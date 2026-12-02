
export interface Post {
  post_id: number;
  price: number;
  description: string;  // ex. number of cans/bags, weight of recyclables, type of recyclables (glass, aluminum cans, etc)
  pickup_location: PickupLocation; 
  pickup_notes: string;
  time_slots: TimeSlot[];
  photos: string[];
  delivery_instruction: "outside pickup" | "knock please";
  pickup_status: PickupStatus;
  post_status: PostStatus;
  expires_at: string;
  driver_name?: string | null;
}

export type PickupStatus =
  | "finding_driver"
  | "driver_accepted"
  | "pickup_completed";

export type TimeSlot = {
  day_of_week: number;
  start_time: string;
  end_time: string;
};

export type PostPhoto = {
  url: string;
  publicId: string;
};

export type PickupLocation = {
  address_line: string;
  city: string;
  state: string;
  zip_code: string;
  latitude: number;
  longitude: number;
};

export type PickupRequest = {
  request_id: number;
  post_id: number;
  collector_id: number;
  request_status: string;
  created_at: string;
  collector_name: string;
};

export type PostStatus = "active" | "expired" | "archived";


export const days = [
  { label: "Monday", value: 1 },
  { label: "Tuesday", value: 2 },
  { label: "Wednesday", value: 3 },
  { label: "Thursday", value: 4 },
  { label: "Friday", value: 5 },
  { label: "Saturday", value: 6 },
  { label: "Sunday", value: 7 },
];

export function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);

  const period = hours >= 12 ? "PM" : "AM";
  const hour = hours % 12 || 12;

  return `${hour}:${String(minutes).padStart(2, "0")} ${period}`;
}

