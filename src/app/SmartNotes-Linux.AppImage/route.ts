import { downloadBridgeResponse } from "@/lib/download-bridge";

const TARGET_URL =
  "https://github.com/andreykz520-lang/smartnotes-app/releases/download/v1.0.4/SmartNotes.AI-1.0.8.AppImage";

export async function GET() {
  return downloadBridgeResponse("SmartNotes AI для Linux (.AppImage)", TARGET_URL);
}
