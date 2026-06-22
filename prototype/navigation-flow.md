# Navigation Flow Diagrams

This document specifies the allowed user flow transitions between screens and modules.

All flows are **LOCKED** to maintain navigation integrity.

---

## 🔐 1. Authentication Flow
```mermaid
graph TD
    Guest[Guest User] -->|Open App| LoginPage[/login]
    LoginPage -->|No Account?| RegisterPage[/register]
    RegisterPage -->|Create Workspace| DashboardPage[/dashboard]
    LoginPage -->|Authenticate Credentials| DashboardPage[/dashboard]
    DashboardPage -->|Click Log Out| LoginPage
```
*Status: **LOCKED***

---

## 📝 2. Create & Schedule Post Flow
```mermaid
graph TD
    Dashboard[/dashboard] -->|Click Create Post| Step1[Step 1: Platforms Select]
    Step1 -->|Select Platforms| Step2[Step 2: Media Upload]
    Step2 -->|Upload Asset| Step3[Step 3: Caption AI Generator]
    Step3 -->|Generate & Polish Caption| Step4[Step 4: AI Comment Variations]
    Step4 -->|Select Variation & Delay| Step5[Step 5: Social Mobile Previews]
    Step5 -->|Inspect Device Mockup| Step6[Step 6: Timezones & UTC Preview]
    Step6 -->|Click Schedule Post| Success[/wizard-success]
    Success -->|Click Dashboard| Dashboard
    Success -->|Click Create Another| Step1
```
*Status: **LOCKED***

---

## 🌐 3. Social Account Connection Flow
```mermaid
graph TD
    Dashboard[/dashboard] -->|Click Social Accounts| Accounts[/social]
    Accounts -->|Click Add Connection| LimitCheck{Check Active Plan Quota}
    LimitCheck -->|Limit Exceeded| UpgradeModal[Show Upgrade Plan CTA Modal]
    LimitCheck -->|Quota Available| ConnectModal[Show Platform OAuth Selector Modal]
    ConnectModal -->|Complete Mock OAuth| ConnectedList[Refresh Active Connections List]
```
*Status: **LOCKED***

---

## 💳 4. Localized Subscription & Checkout Flow
```mermaid
graph TD
    Dashboard[/dashboard] -->|Settings or Upgrade Link| Subscription[/subscription]
    Subscription -->|Adjust Settings Country| LocaleDetection{Region Check}
    LocaleDetection -->|Country = Indonesia| IDRPlan[Show Rupiah pricing + Midtrans/Xendit]
    LocaleDetection -->|Country != Indonesia| USDPlan[Show USD pricing + Paddle/Lemon]
    IDRPlan -->|Click Subscribe| CheckoutModal[Render Checkout Flow Modal]
    USDPlan -->|Click Subscribe| CheckoutModal
    CheckoutModal -->|Step 1: Payee Info| CheckoutModal
    CheckoutModal -->|Step 2: Processing charge| CheckoutModal
    CheckoutModal -->|Step 3: Authorization success| ActiveSubscription[Upgrade tier quota limits + Lock Country]
```
*Status: **LOCKED***

---

## 🛡️ 5. Superadmin Portal Flow
```mermaid
graph TD
    Dashboard[/dashboard] -->|System Controls: Sidebar| Admin[/admin]
    Admin -->|Tab 1: Config| PlansTab[Plan Management: Limits/Price]
    Admin -->|Tab 2: Gateway| GatewayTab[Payment Gateways Setup]
    Admin -->|Tab 3: Key Vault| KeysTab[Claude & Gemini API credentials]
    Admin -->|Tab 4: Incidents| FraudTab[Fraud Logs: Region Hopping simulations]
    FraudTab -->|Click Simulate Region Hop| LogUpdate[Add Geolocation mismatch incident alerts]
```
*Status: **LOCKED***
