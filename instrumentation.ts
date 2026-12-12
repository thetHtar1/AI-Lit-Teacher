export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { warmMedia } = await import("./lib/minio");
  await warmMedia();
}
