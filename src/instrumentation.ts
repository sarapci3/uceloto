export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { ensureDatabaseReady } = await import("./db/bootstrap");
    // Sunucu açılışını bloklamadan arka planda kataloğu hazırla.
    void ensureDatabaseReady();
  }
}
