export const config = {
    adminTokens: new Set(
        (process.env.ADMIN_TOKENS ?? "").split(",").map((t) => t.trim()).filter(Boolean)
    ),
};