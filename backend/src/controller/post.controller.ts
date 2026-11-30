import { ResultSetHeader } from "mysql2";
import { db } from "../config/database";
import  cloudinary  from "../config/cloudinary"
import { Controller, Get, Param, BadRequestException, Post, Body, InternalServerErrorException, Patch } from "@nestjs/common";

@Controller("api/posts")
export class PostController {

  // for the collector view, get active posts to display on map
  @Get("active")
  async getActivePosts() {
    //console.log("GET /api/posts/active was called");
    const [rows] = await db.query(
      `SELECT p.post_id, p.price, p.description, p.address_line, p.city, p.state, p.zip_code, p.latitude, p.longitude, p.pickup_notes, p.delivery_instruction, p.post_status, p.expires_at, p.has_driver, p.is_picked_up,
        (SELECT JSON_ARRAYAGG(pp.photo_url) FROM PostPhotos pp WHERE pp.post_id = p.post_id) AS photos,
        (SELECT JSON_ARRAYAGG(JSON_OBJECT('day_of_week', ta.day_of_week, 'start_time', ta.start_time,'end_time', ta.end_time)) FROM TimeAvailable ta WHERE ta.post_id = p.post_id) AS time_slots
      FROM Posts p
      WHERE p.post_status = 'active'
      ORDER BY p.post_id DESC`
    );

    const posts = (rows as any[]).map((row) => ({
      post_id: row.post_id,
      price: row.price,
      description: row.description,
      pickup_location: {
        address_line: row.address_line,
        city: row.city,
        state: row.state,
        zip_code: row.zip_code,
        latitude: Number(row.latitude),
        longitude: Number(row.longitude),
      },
      pickup_notes: row.pickup_notes,
      time_slots: typeof row.time_slots === "string" ? JSON.parse(row.time_slots) : row.time_slots ?? [],
      photos: typeof row.photos === "string" ? JSON.parse(row.photos) : row.photos ?? [],
      delivery_instruction: row.delivery_instruction,
      pickup_status: row.is_picked_up
        ? "pickedUp"
        : row.has_driver
          ? "driverAccepted"
          : "findingDriver",
      post_status: row.post_status,
      expires_at: row.expires_at
    }));

    return posts;
  }

  // for customer view, get user's own posts to display
  @Get("user/:userId")
  async getUserPosts(@Param("userId") userIdParam: string) {
    const userId = Number(userIdParam);

    if (Number.isNaN(userId)) {
      throw new BadRequestException("Invalid customer ID");
    }

    const [rows] = await db.query(
      `SELECT p.post_id, p.price, p.description, p.address_line, p.city, p.state, p.zip_code, p.latitude, p.longitude, p.pickup_notes, p.delivery_instruction, p.post_status, p.expires_at, p.has_driver, p.is_picked_up,
        (SELECT JSON_ARRAYAGG(pp.photo_url) FROM PostPhotos pp WHERE pp.post_id = p.post_id) AS photos,
        (SELECT JSON_ARRAYAGG(JSON_OBJECT('day_of_week', ta.day_of_week, 'start_time', ta.start_time,'end_time', ta.end_time)) FROM TimeAvailable ta WHERE ta.post_id = p.post_id) AS time_slots,
        d.display_name AS driver_name
      FROM Posts p
        LEFT JOIN Users d ON p.driver_id = d.user_id
      WHERE p.posted_by = ?
      ORDER BY p.post_id DESC`,
      [userId]
    );

    const posts = (rows as any[]).map((row) => ({
      post_id: row.post_id,
      price: row.price,
      description: row.description,
      pickup_location: {
        address_line: row.address_line,
        city: row.city,
        state: row.state,
        zip_code: row.zip_code,
        latitude: Number(row.latitude),
        longitude: Number(row.longitude),
      },
      pickup_notes: row.pickup_notes,
      time_slots: typeof row.time_slots === "string" ? JSON.parse(row.time_slots) : row.time_slots ?? [],
      photos: typeof row.photos === "string" ? JSON.parse(row.photos) : row.photos ?? [],
      delivery_instruction: row.delivery_instruction,
      pickup_status: row.is_picked_up
        ? "pickedUp"
        : row.has_driver
          ? "driverAccepted"
          : "findingDriver",
      post_status: row.post_status,
      expires_at: row.expires_at,
      driver_name: row.driver_name ?? null,
    }));

    return posts;
  }

  // for edit post, the info needed to fill out form
  @Get(":postId") 
  async getPost(@Param("postId") postIdParam: string) {
    const postId = Number(postIdParam);

    const [rows] = await db.query<any[]>(
      `SELECT p.price, p.description, p.address_line, p.city, p.state, p.zip_code, p.pickup_notes, p.delivery_instruction, p.post_status, 
        (SELECT JSON_ARRAYAGG(JSON_OBJECT('url', pp.photo_url,'publicId', pp.cloudinary_public_id)) FROM PostPhotos pp WHERE pp.post_id = p.post_id) AS photos,
        (SELECT JSON_ARRAYAGG(JSON_OBJECT('day_of_week', ta.day_of_week, 'start_time', ta.start_time,'end_time', ta.end_time)) FROM TimeAvailable ta WHERE ta.post_id = p.post_id) AS time_slots
      FROM Posts p
      WHERE p.post_id = ?
      LIMIT 1`,
      [postId],
    );

    return rows[0];
  }

  @Post("user/:userId")
  async createPost(@Param("userId") userIdParam: string, @Body() body: any,) {
    const userId = Number(userIdParam);

    if (Number.isNaN(userId)) {
      throw new BadRequestException("Invalid user ID");
    }

    console.log([
        userId,
        body.price,
        body.description,
        body.address_line,
        body.city,
        body.state,
        body.zip_code,
        body.latitude,
        body.longitude,
        body.pickup_notes,
        body.delivery_instruction,
      ]);

    const {price, description, address_line, city, state, zip_code, latitude, longitude, pickup_notes, delivery_instruction, photos = [], time_slots = []} = body;

    const connection = await db.getConnection();

    try {
      await connection.beginTransaction();

      const [postResult] =
        await connection.execute<ResultSetHeader>(
          `INSERT INTO Posts (posted_by, price, description, address_line, city, state, zip_code, latitude, longitude, 
            pickup_notes, delivery_instruction, post_status, expires_at, has_driver, is_picked_up)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 
          'active', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL (6 - WEEKDAY(CURDATE())) DAY),'23:59:59'), false, false)`,
          [
            userId, price, description, address_line, city, state,
            zip_code, latitude, longitude, pickup_notes, delivery_instruction
          ],
        );

      const postId = postResult.insertId;

      for (let i = 0; i < photos.length; i++) {
        await connection.execute(
          `
          INSERT INTO PostPhotos (post_id, photo_order, photo_url, cloudinary_public_id)
          VALUES (?, ?, ?, ?)
          `,
          [postId, i, photos[i].url, photos[i].publicId],
        );
      }

      for (let i = 0; i < time_slots.length; i++) {
        const slot = time_slots[i];

        await connection.execute(
          `
          INSERT INTO TimeAvailable (time_id, post_id, day_of_week, start_time, end_time)
          VALUES (?, ?, ?, ?, ?)
          `,
          [i + 1, postId, slot.day_of_week, slot.start_time, slot.end_time],
        );
      }

      await connection.commit();

      return {
        message: "Post created successfully",
        post_id: postId,
      };
    } catch (error) {
      await connection.rollback();

      console.error("Error creating post:", error);

      throw new InternalServerErrorException(
        "Could not create post",
      );
    } finally {
      connection.release();
    }
  }

  @Patch(":postId")
  async updatePost(@Param("postId") postIdParam: string, @Body() body: any) {
    const postId = Number(postIdParam);
    const connection = await db.getConnection();
    let removedPublicIds: string[] = [];

    try {
      await connection.beginTransaction();

      await connection.query(
        `
        UPDATE Posts
        SET price = ?, description = ?, address_line = ?, city = ?, state = ?, zip_code = ?, latitude = ?, longitude = ?, 
            pickup_notes = ?, delivery_instruction = ?
        WHERE post_id = ?
        `,
        [
          body.price,
          body.description,
          body.address_line,
          body.city,
          body.state,
          body.zip_code,
          body.latitude,
          body.longitude,
          body.pickup_notes,
          body.delivery_instruction,
          postId,
        ],
      );

      await connection.query(
        `DELETE FROM TimeAvailable WHERE post_id = ?`,
        [postId],
      );

      for (let i = 0; i < (body.time_slots ?? []).length; i++) {
        const slot = body.time_slots[i];

        await connection.query(
          `
          INSERT INTO TimeAvailable
            (time_id, post_id, day_of_week, start_time, end_time)
          VALUES (?, ?, ?, ?, ?)
          `,
          [
            i + 1,
            postId,
            slot.day_of_week,
            slot.start_time.split(".")[0],
            slot.end_time.split(".")[0],
          ],
        );
      }


      if (Array.isArray(body.photos)) {
        const [oldPhotoRows] = await connection.query<any[]>(
          `
          SELECT cloudinary_public_id
          FROM PostPhotos
          WHERE post_id = ?
          `,
          [postId],
        );

        const oldPublicIds = oldPhotoRows.map((photo) => photo.cloudinary_public_id).filter(Boolean);

        const photos = (body.photos ?? []) as PostPhoto[];
        const newPublicIds = photos.map((photo) => photo.publicId).filter(Boolean);
        removedPublicIds = oldPublicIds.filter((oldId) => !newPublicIds.includes(oldId));

        // Replace this post's photo records
        await connection.query(
          `
          DELETE FROM PostPhotos
          WHERE post_id = ?
          `,
          [postId],
        );

        // Insert the photos that remain and any newly uploaded photos
        for (let i = 0; i < photos.length; i++) {
          const photo = photos[i];

          await connection.query(
            `
            INSERT INTO PostPhotos (post_id, photo_order, photo_url, cloudinary_public_id)
            VALUES (?, ?, ?, ?)
            `,
            [
              postId,
              i + 1,
              photo.url,
              photo.publicId,
            ],
          );
        }
      }

      await connection.commit();
    
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }

    // The database connection is released before contacting Cloudinary
    for (const publicId of removedPublicIds) {
      try {
        await cloudinary.uploader.destroy(publicId);
      } catch (error) {
        console.error(
          "Could not delete Cloudinary image:",
          publicId,
          error,
        );
      }
    }

    return { message: "Post updated successfully" };

  }

  @Patch(":postId/archive")
  async archivePost(@Param("postId") postIdParam: string) {
    const postId = Number(postIdParam);

    await db.query(
      `
      UPDATE Posts
      SET post_status = 'archived'
      WHERE post_id = ?
      `,
      [postId],
    );

    return { message: "Post archived successfully" };
  }

  @Patch(":postId/reactivate")
  async reactivatePost(@Param("postId") postIdParam: string) {
    const postId = Number(postIdParam);

    await db.query(
      `
      UPDATE Posts
      SET post_status = 'active',
          expires_at = TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL (6 - WEEKDAY(CURDATE())) DAY), '23:59:59')
      WHERE post_id = ?
        AND post_status = 'expired'
      `,
      [postId],
    );

    return { message: "Post reactivated successfully" };
  }

  @Get("accepted/:collectorId")
  async getAcceptedRequests(
    @Param("collectorId") collectorIdParam: string
  ) {
    const collectorId = Number(collectorIdParam);

    if (Number.isNaN(collectorId)) {
      throw new BadRequestException("Invalid collector ID");
    }

    const [rows] = await db.query<any[]>(
      `
      SELECT
        pr.request_id,
        pr.post_id,
        pr.collector_id,
        pr.request_status,
        pr.created_at,
        p.price,
        p.description,
        p.address_line,
        p.city,
        p.state,
        p.zip_code,
        p.latitude,
        p.longitude,
        p.pickup_notes,
        p.delivery_instruction,
        p.post_status,
        p.expires_at,
    
        (
          SELECT JSON_ARRAYAGG(pp.photo_url)
          FROM PostPhotos pp
          WHERE pp.post_id = p.post_id
        ) AS photos
    
      FROM PickupRequests pr
      JOIN Posts p ON pr.post_id = p.post_id
      WHERE pr.collector_id = ?
        AND pr.request_status = 'accepted'
      ORDER BY pr.created_at DESC
      `,
      [collectorId]
    );
    console.log("Accepted rows from database:", rows);
    const posts = (rows as any[]).map((row) => ({
      post_id: row.post_id,
      price: row.price,
      description: row.description,
      pickup_location: {
        address_line: row.address_line,
        city: row.city,
        state: row.state,
        zip_code: row.zip_code,
        latitude: Number(row.latitude),
        longitude: Number(row.longitude),
      },
      pickup_notes: row.pickup_notes,
      time_slots: typeof row.time_slots === "string" ? JSON.parse(row.time_slots) : row.time_slots ?? [],
      photos: typeof row.photos === "string" ? JSON.parse(row.photos) : row.photos ?? [],
      delivery_instruction: row.delivery_instruction,
      pickup_status: row.is_picked_up
        ? "pickedUp"
        : row.has_driver
          ? "driverAccepted"
          : "findingDriver",
      post_status: row.post_status,
      expires_at: row.expires_at
    }));
    return posts;
  }

}


type PostPhoto = {
  url: string;
  publicId: string;
};