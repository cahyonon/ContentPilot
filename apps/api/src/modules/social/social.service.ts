import { Injectable, UnauthorizedException, NotFoundException, BadRequestException } from "@nestjs/common";
import { SocialAccountRepository } from "./social.repository";
import { QuotaService } from "./quota.service";
import { ProviderRegistry } from "./providers/provider.registry";
import { OAuthStateService } from "./oauth-state.service";
import { encrypt } from "./crypto.helper";

@Injectable()
export class SocialService {
  constructor(
    private readonly socialAccountRepository: SocialAccountRepository,
    private readonly quotaService: QuotaService,
    private readonly providerRegistry: ProviderRegistry,
    private readonly oauthStateService: OAuthStateService
  ) {}

  async connect(userId: string, platform: string) {
    // 1. Validate quota before initiating OAuth connection redirect
    await this.quotaService.validateQuota(userId, platform);

    // 2. Generate secure cryptographically random state parameter
    const state = this.oauthStateService.generate(userId);

    // 3. Retrieve authorization redirect details from provider implementation
    const provider = this.providerRegistry.getProvider(platform);
    return provider.authorize(userId, state);
  }

  async callback(userId: string, platform: string, code: string, state: string) {
    // 1. Validate and consume state token to mitigate CSRF and replay attacks
    const isStateValid = this.oauthStateService.consume(state, userId);
    if (!isStateValid) {
      throw new BadRequestException("Invalid or expired OAuth state parameter");
    }

    // 2. Re-validate quota for API request integrity
    await this.quotaService.validateQuota(userId, platform);

    // 3. Perform code-token exchange
    const provider = this.providerRegistry.getProvider(platform);
    const tokens = await provider.exchangeToken(userId, code, state);

    // 4. Encrypt access/refresh keys using AES-256-GCM for secure database storage
    const accessTokenEncrypted = encrypt(tokens.accessToken);
    const refreshTokenEncrypted = tokens.refreshToken ? encrypt(tokens.refreshToken) : null;

    let tokenExpiresAt = null;
    if (tokens.expiresIn) {
      tokenExpiresAt = new Date(Date.now() + tokens.expiresIn * 1000);
    }

    // 5. Save or update the social account record
    const existing = await this.socialAccountRepository.findByUserAndPlatformId(
      userId,
      platform,
      tokens.providerUserId
    );

    if (existing) {
      return this.socialAccountRepository.update(existing.id, {
        providerUsername: tokens.providerUsername,
        displayName: tokens.displayName || null,
        avatarUrl: tokens.avatarUrl || null,
        accessTokenEncrypted,
        refreshTokenEncrypted,
        tokenExpiresAt,
        status: "ACTIVE",
        lastSyncAt: new Date(),
      });
    }

    return this.socialAccountRepository.create({
      userId,
      platform,
      providerUserId: tokens.providerUserId,
      providerUsername: tokens.providerUsername,
      displayName: tokens.displayName || null,
      avatarUrl: tokens.avatarUrl || null,
      accessTokenEncrypted,
      refreshTokenEncrypted,
      tokenExpiresAt,
      status: "ACTIVE",
      lastSyncAt: new Date(),
    });
  }

  async disconnect(userId: string, accountId: string) {
    const account = await this.socialAccountRepository.findById(accountId);
    if (!account) {
      throw new NotFoundException("Social account not found");
    }

    if (account.userId !== userId) {
      throw new UnauthorizedException("You are not authorized to disconnect this account");
    }

    await this.socialAccountRepository.delete(accountId);
    return { success: true, message: "Disconnected successfully" };
  }

  async getAccounts(userId: string) {
    const accounts = await this.socialAccountRepository.findAllByUserId(userId);
    // Sanitize response so encrypted credentials are not leaked to frontend Client
    return accounts.map((a) => ({
      id: a.id,
      platform: a.platform,
      providerUserId: a.providerUserId,
      providerUsername: a.providerUsername,
      displayName: a.displayName,
      avatarUrl: a.avatarUrl,
      status: a.status,
      lastSyncAt: a.lastSyncAt,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
    }));
  }

  async getProvidersHealth() {
    // Health monitor mock telemetry. Simulates checking APIs connectivity
    return {
      tiktok: { status: "HEALTHY", lastChecked: new Date() },
      facebook: { status: "HEALTHY", lastChecked: new Date() },
      instagram: { status: "HEALTHY", lastChecked: new Date() },
      youtube: { status: "HEALTHY", lastChecked: new Date() },
      x: { status: "HEALTHY", lastChecked: new Date() },
    };
  }
}
