import {Body, Controller, Get, NotFoundException, Param, Patch} from "@nestjs/common";
import { db } from "../config/database";

@Controller("api/users")
export class UserController {
  @Get(":userId")
  async getUser(@Param("userId") userIdParam: string) {
    const userId = Number(userIdParam);

    const [rows] = await db.query<any[]>(
      `
      SELECT user_id, display_name, email, profile_photo
      FROM Users
      WHERE user_id = ?
      `,
      [userId],
    );

    if (rows.length === 0) {
      throw new NotFoundException("User not found");
    }

    return rows[0];
  }

  @Patch(":userId/profile")
  async updateProfile(
    @Param("userId") userIdParam: string,
    @Body() body: any,
  ) {
    const userId = Number(userIdParam);

    await db.query(
      `
      UPDATE Users
      SET display_name = ?,
          email = ?,
          profile_photo = ?
      WHERE user_id = ?
      `,
      [
        body.display_name,
        body.email,
        body.profile_photo,
        userId,
      ],
    );

    return { message: "Profile updated successfully" };
  }
}