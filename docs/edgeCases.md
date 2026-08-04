# AI Shopping Assistant - Edge Cases & Mitigation Strategies

This document outlines the detailed edge cases for the AI Shopping Assistant, grouped by functional areas. These edge cases account for unusual user behavior, AI unpredictability, and system limitations based on the MVP and phased architecture.

---

## 1. Cart & Trigger Edge Cases

| Edge Case | Description | Mitigation Strategy |
| :--- | :--- | :--- |
| **Identical Items Only** | Cart contains multiple quantities of the same item (e.g., 5 bottles of water). | Trigger logic should require at least 2 *unique* product categories, not just 2 items. |
| **Bizarre Combinations** | User adds completely unrelated items (e.g., Ice Cream + Toilet Cleaner). | Fall back to generic recommendations or suppress the widget entirely if confidence in mission detection is below a certain threshold. |
| **Bulk Orders (Too Many Items)** | Cart contains 50+ items, which may exceed LLM prompt token limits or slow down inference. | Limit the context passed to the LLM to the top 10 most recently added items, or the highest value items. |
| **Rapid Cart Changes** | User adds/removes items quickly while the AI is still generating previous recommendations. | Cancel in-flight API requests (debounce the trigger by 1-2 seconds) to avoid flashing stale recommendations. |
| **Emptying the Cart** | User removes items, bringing the cart count below the trigger threshold (2). | Instantly hide the AI Shopping Assistant widget. |

## 2. Recommendation & AI Quality Edge Cases

| Edge Case | Description | Mitigation Strategy |
| :--- | :--- | :--- |
| **Self-Recommendation** | The AI recommends a product that is already in the user's cart. | The Backend Recommendation Engine must aggressively filter out `product_id`s or `category_id`s already present in the cart state. |
| **Out-of-Stock (OOS) Suggestions** | A recommended product goes out of stock in the backend between recommendation generation and user clicking "Add". | Double-check real-time inventory before displaying the card. Show a graceful fallback or disable the "Add" button if state changes. |
| **Inappropriate / Sensitive Recommendations** | AI suggests age-restricted items (alcohol, tobacco) or controversial products based on benign inputs. | Maintain a strict deny-list of categories that the AI is never allowed to recommend unless explicitly searched by the user. |
| **Hallucinated Explanations** | The AI generates an explanation that is factually incorrect or grammatically nonsensical. | Use few-shot prompting with strict structural constraints. Cap explanation length to ensure it doesn't break the UI. |
| **Low Confidence Missions** | AI outputs a generic or extremely vague mission (e.g., "Buying groceries"). | If the mission is too broad, rely on "Frequently Bought Together" fallback logic instead of displaying a low-quality AI mission. |

## 3. User Interface (UI) & Interaction

| Edge Case | Description | Mitigation Strategy |
| :--- | :--- | :--- |
| **Slow Network/High Latency** | The inference takes longer than 3-4 seconds. | Display a sleek shimmer/skeleton loading state (e.g., "AI is analyzing your cart...") so the user knows something is happening without blocking the checkout flow. |
| **Excessively Long Explanations** | AI generates a 3-sentence explanation that breaks the card height. | Enforce character limits in the LLM prompt. Truncate with ellipses (...) in the UI with an option to expand if necessary. |
| **Spamming "Not Relevant"** | User repeatedly dismisses every suggestion to clear the UI. | Store the dismissal state locally. If dismissed 3 times in a single session, hide the widget for the remainder of the session. |
| **Accidental "Add All"** | User clicks "Add All" but meant to click a single item. | Provide an immediate "Undo" toast notification at the bottom of the screen to quickly reverse the bulk action. |

## 4. Phase-Specific Edge Cases

### Phase 3: Persistent User Profiling
*   **Conflicting Personas:** A user frequently buys both baby diapers and dog food, resulting in overlapping personas.
    *   *Mitigation:* Weigh the immediate cart context higher than the persistent persona. If the cart has baby items, prioritize the New Parent persona for that specific session.
*   **Shared Accounts:** Multiple family members use the same Zepto account, skewing the persona data (e.g., sudden shift from healthy snacks to junk food).
    *   *Mitigation:* Allow temporary persona suppression based on drastic deviations in the current cart's basket composition.

### Phase 4: Contextual Personalization
*   **Weather Extremes:** A severe weather event (e.g., hurricane or flood warning) triggers the weather context API.
    *   *Mitigation:* Suppress promotional or novelty "snacking" recommendations and instead surface essential household supplies/water, or disable the context injection entirely during localized emergencies.

### Phase 5: Multi-Mission Support
*   **Over-Segmentation:** The Cart Clustering Engine breaks a 4-item cart into 4 separate missions.
    *   *Mitigation:* Set a minimum threshold for cluster sizes. A mission should ideally only be formed if it has a strong anchor or represents a recognized pattern. If not, group the remaining items into a "General Needs" cluster.
