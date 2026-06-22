# Provider Capability Matrix

This matrix documents the functional capabilities supported by each social media platform provider adapter within ContentPilot.

| Capability / Feature | Facebook | Instagram | TikTok | YouTube | X (Twitter) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Supports Video** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Supports Image** | ✅ | ✅ | ❌ | ❌ | ✅ |
| **Supports Carousel** | ✅ | ✅ | ❌ | ❌ | ✅ |
| **Supports First Comment**| ✅ | ✅ | ❌ | ❌ | ❌ |
| **Supports Hashtags** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Supports Schedule** | ✅ | ✅ | ✅ | ✅ | ✅ |

## ⚙️ Capabilities Details

* **TikTok / YouTube Constraints:** Due to API boundaries, TikTok and YouTube are strictly limited to video format uploads. Attempts to route image payloads to these platforms must be blocked at validation check time.
* **First Comment Support:** Only Facebook and Instagram support automatically posting a first comment (e.g. for listing links or tags) alongside the main media post content.
