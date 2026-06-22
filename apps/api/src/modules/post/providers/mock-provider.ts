import { AIProvider, AICaptionInput, AICaptionOutput } from "./ai-provider.interface";

export class MockProvider implements AIProvider {
  async generateCaption(input: AICaptionInput): Promise<AICaptionOutput> {
    const { platform, language, productName = "ContentPilot", description = "SaaS application" } = input;
    const isIndo = language.toLowerCase() === "indonesia" || language.toLowerCase() === "id" || language.toLowerCase() === "indonesian";

    if (isIndo) {
      return {
        caption: `Memperkenalkan ${productName}! Solusi terbaik untuk mengotomatiskan dan menjadwalkan postingan Anda di platform ${platform}. ${description}. Sangat cocok untuk content creator dan bisnis kecil yang ingin menghemat waktu.`,
        hashtags: ["ContentPilot", "DigitalMarketing", platform, "SaaS", "Automation", "ContentCreator"],
        CTA: "Klik link di bio untuk coba gratis sekarang juga!",
      };
    }

    return {
      caption: `Introducing ${productName}! The ultimate solution to automate and schedule your social media posts on ${platform}. ${description}. Streamline your workflows and save hours of manual posting.`,
      hashtags: ["ContentPilot", "DigitalMarketing", platform, "SaaS", "Automation", "ContentCreator"],
      CTA: "Click the link in our bio to start your free trial today!",
    };
  }
}
