import type { WhatsAppProvider, ProviderConfig } from "./types"
import { WhatsAppWebProvider } from "./whatsapp-web-provider"
import { WhatsAppCloudProvider } from "./whatsapp-cloud-provider"

export class WhatsAppProviderFactory {
  static createProvider(config: ProviderConfig): WhatsAppProvider {
    switch (config.type) {
      case "whatsapp-web":
        return new WhatsAppWebProvider()

      case "whatsapp-cloud":
        if (!config.credentials?.apiKey || !config.credentials?.phoneNumberId) {
          throw new Error("WhatsApp Cloud API requires apiKey and phoneNumberId")
        }
        return new WhatsAppCloudProvider(config.credentials.apiKey, config.credentials.phoneNumberId)

      default:
        throw new Error(`Unsupported provider type: ${config.type}`)
    }
  }

  static getDefaultProvider(): WhatsAppProvider {
    // For MVP, use WhatsApp Web
    // Can be changed to Cloud API by updating environment variable
    const providerType = (process.env.WHATSAPP_PROVIDER || "whatsapp-web") as "whatsapp-web" | "whatsapp-cloud"

    return this.createProvider({ type: providerType })
  }
}
