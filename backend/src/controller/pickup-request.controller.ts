import { Controller, Post, Body, BadRequestException, NotFoundException, Param, Get, Patch } from "@nestjs/common";
import { db } from "../config/database";

@Controller("api/pickup-requests")
export class PickupRequestsController {
@Post(":postId")
async requestPickup(@Param("postId") postIdParam: string, @Body("collectorId") collectorId: number) {
    const postId = Number(postIdParam);

    if (Number.isNaN(postId) || !collectorId) {
        throw new BadRequestException("Invalid post or collector ID");
    }

    const [posts] = await db.query<any[]>(
        `
        SELECT post_id, posted_by, post_status
        FROM Posts
        WHERE post_id = ?
        `,
        [postId],
    );

    if (posts.length === 0) {
        throw new NotFoundException("Post not found");
    }

    if (posts[0].post_status !== "active") {
        throw new BadRequestException("This post is no longer active");
    }

    if (posts[0].posted_by === Number(collectorId)) {
        throw new BadRequestException(
        "You cannot request your own post",
        );
    }

    await db.execute(
        `
        INSERT INTO PickupRequests
        (post_id, collector_id)
        VALUES (?, ?)
        `,
        [postId, collectorId],
    );

    return {
        message: "Pickup request sent",
    };
}

@Get("user/:userId")
async getPostRequests(
  @Param("userId") userIdParam: string,
) {
  const userId = Number(userIdParam);

  const [rows] = await db.query(
    `
    SELECT pr.request_id, pr.post_id, pr.collector_id, pr.request_status, pr.created_at, u.display_name AS collector_name
    FROM PickupRequests pr
        JOIN Posts p ON pr.post_id = p.post_id
        JOIN Users u ON pr.collector_id = u.user_id
    WHERE p.posted_by = ? AND pr.request_status = 'pending'
    ORDER BY pr.created_at DESC
    `,
    [userId],
  );

  return rows;
}

@Patch(":requestId/status")
async updateRequestStatus(@Param("requestId") requestIdParam: string, @Body("status") status: "accepted" | "declined",) {
  const requestId = Number(requestIdParam);

  if (!["accepted", "declined"].includes(status)) {
    throw new BadRequestException("Invalid request status");
  }

  const [requests] = await db.query<any[]>(
    `
    SELECT request_id, post_id, collector_id
    FROM PickupRequests
    WHERE request_id = ?
    `,
    [requestId],
  );

  if (requests.length === 0) {
    throw new NotFoundException("Request not found");
  }

  const request = requests[0];

  await db.query(
    `
    UPDATE PickupRequests
    SET request_status = ?
    WHERE request_id = ?
    `,
    [status, requestId],
  );

  if (status === "accepted") {
    await db.query(
      `
      UPDATE Posts
      SET has_driver = TRUE,
          driver_id = ?
      WHERE post_id = ?
      `,
      [request.collector_id, request.post_id],
    );
  }

  return {
    message: `Request ${status}`,
  };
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

  @Get("pending/:collectorId")
  async getPendingRequests(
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
        AND pr.request_status = 'pending'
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