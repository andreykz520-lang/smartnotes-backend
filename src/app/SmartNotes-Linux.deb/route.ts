import { downloadBridgeResponse } from "@/lib/download-bridge";

const TARGET_URL =
  "https://github.com/andreykz520-lang/smartnotes-app/releases/download/v1.0.4/smartnotesapp_1.0.8_amd64.deb";

export async function GET() {
  return downloadBridgeResponse("SmartNotes AI для Linux (.deb)", TARGET_URL);
}
