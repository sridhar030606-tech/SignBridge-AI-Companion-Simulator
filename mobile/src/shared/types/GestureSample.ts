export interface GestureSample {
  id?: number;
  label: string;
  landmarks_json: string; // JSON string of 21 landmark points
  created_at: string;
}
