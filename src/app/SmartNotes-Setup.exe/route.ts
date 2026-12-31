import { downloadBridgeResponse } from "@/lib/download-bridge";

const TARGET_URL =
  "https://github.com/andreykz520-lang/smartnotes-app/releases/download/v1.0.4/SmartNotes.AI.Setup.1.0.8.exe";

export async function GET() {
  return downloadBridgeResponse("SmartNotes AI для Windows", TARGET_URL);
}
