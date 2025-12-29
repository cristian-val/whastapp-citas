export const whatsappConfig = {
  // Set to 'mock' for v0 preview/serverless, 'real' for VPS deployment
  mode: (process.env.WHATSAPP_MODE || "mock") as "mock" | "real",

  // Mock mode settings
  mockSettings: {
    simulateQRDelay: 2000, // 2 seconds to generate mock QR
    simulateConnectionDelay: 3000, // 3 seconds to simulate connection
    mockPhoneNumber: "+1234567890",
  },
}

export const isMockMode = () => whatsappConfig.mode === "mock"
