import { downloadBridgeResponse } from "@/lib/download-bridge";

const TARGET_URL =
  "https://github.com/andreykz520-lang/smartnotes-app/releases/download/v1.0.4/smartnotesapp-1.0.8.tar.gz";

export async function GET() {
  return downloadBridgeResponse("SmartNotes AI для Linux (.tar.gz)", TARGET_URL);
}
