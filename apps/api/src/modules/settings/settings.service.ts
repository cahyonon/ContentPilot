import { Injectable, NotFoundException } from "@nestjs/common";
import { SettingsRepository } from "./settings.repository";

@Injectable()
export class SettingsService {
  constructor(private readonly settingsRepository: SettingsRepository) {}

  async getSettings(userId: string) {
    const settings = await this.settingsRepository.findByUserId(userId);
    if (!settings) {
      throw new NotFoundException("Settings for user not found");
    }
    return settings;
  }

  async updateSettings(userId: string, dto: any) {
    const currentSettings = await this.settingsRepository.findByUserId(userId);
    if (!currentSettings) {
      throw new NotFoundException("User not found");
    }

    const updatePayload: any = {};

    if (dto.country !== undefined) {
      updatePayload.country = dto.country;
      
      // Localized Currency Lock Rule
      const isIndonesia = dto.country.toLowerCase() === "indonesia" || dto.country.toLowerCase() === "id";
      updatePayload.currency = isIndonesia ? "IDR" : "USD";
    }

    if (dto.timezone !== undefined) {
      updatePayload.timezone = dto.timezone;
    }

    // Support both language and preferredLanguage naming fields
    const lang = dto.language ?? dto.preferredLanguage;
    if (lang !== undefined) {
      updatePayload.language = lang;
    }

    return this.settingsRepository.updateByUserId(userId, updatePayload);
  }
}
