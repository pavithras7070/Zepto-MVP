# Zepto AI Shopping Assistant - Phased Architecture

Based on the problem statement, here is a phased architectural approach to building and scaling **AI Shopping Assistant**.

---

## Phase 1: MVP (Minimum Viable Product)
**Goal:** Deploy a functional prototype demonstrating core AI-native recommendations within the existing Cart page.

### 1. Frontend (Mobile App / Web App Prototype)
*   **AI Shopping Assistant Widget:** Embedded seamlessly in the Cart Page (between Cart Items and Checkout Summary) as per Zepto's design language (Minimal, Premium, Purple accents).
*   **Trigger Logic:** Activates locally when `cart_item_count >= 2`.
*   **UI Components:** 
    *   Mission Title (e.g., "🍳 Looks like you're preparing breakfast")
    *   Horizontal scrollable recommendation cards (Product details, Ratings, "Why?" AI explanation).
    *   "Add All Suggestions" and "Not Relevant" (Dismiss) buttons.

### 2. Backend Services
*   **Cart Context Extractor:** Captures real-time cart state, time of day, and basic user history.
*   **Mission Inference Engine (v1):** Utilizes an LLM (via Groq API for ultra-low latency inference) with a structured prompt containing cart items. It returns a structured JSON predicting the "Mission".
*   **Recommendation Engine:** 
    *   Takes the inferred mission.
    *   Queries the **Product Catalog DB**.
    *   Filters by: Adjacent categories (not in cart), High ratings, Best sellers, High inventory.
*   **Explanation Generator:** An LLM prompt that quickly maps the recommended product to the inferred mission (e.g., "Frequently purchased by customers preparing breakfast").

### 3. Data Storage
*   **Product Catalog DB:** Fast read-replica for querying categories and stock.
*   **Telemetry/Analytics:** Basic event logging for Impressions, Clicks, Add to Cart, and Dismissals.

---

## Phase 2: Feedback Loop & Continuous Learning
**Goal:** AI Shopping Assistant learns from accepted and rejected recommendations to improve relevance.

*   **Feedback Ingestion Service:** Dedicated endpoint to capture implicit (Add to cart, Checkout) and explicit (Dismiss/Not Relevant) feedback.
*   **Data Lake/Warehouse:** Store structured feedback logs for offline processing.
*   **Recommendation Ranking System:** Introduce a lightweight ML ranking model that re-ranks the candidate products based on historical acceptance rates before presenting them to the user.

---

## Phase 3: Persistent User Profiling
**Goal:** Recognize and leverage recurring shopping goals (Fitness, New Parent, Pet Owner).

*   **User Persona Store:** A new database (e.g., Redis or DynamoDB) storing derived customer personas based on long-term purchase history.
*   **Asynchronous Persona Builder:** A batch job that runs nightly to analyze user purchase history and tag users with personas (e.g., `is_pet_owner`, `health_conscious`).
*   **Mission Inference Engine (v2):** The inference engine now combines immediate cart context + long-term user persona tags to make highly targeted cross-category recommendations.

---

## Phase 4: Contextual Personalization
**Goal:** Use external factors like festivals, weather, and seasonality to drive discovery.

*   **Context Ingestion API:** Integrates external data sources:
    *   Weather API (e.g., Raining, Hot).
    *   Events Calendar (e.g., Diwali, Holi, Weekend).
*   **Dynamic Prompting:** The LLM prompt for Mission Inference is injected with real-time context. (e.g., `Cart: [Chips, Cola], Weather: [Raining] -> Mission: Cozy Movie Night / Monsoon Snacking -> Recommend: Hot Pakora Mix`).

---

## Phase 5: Multi-Mission Support
**Goal:** Support complex, large-basket orders with multiple distinct shopping missions.

*   **Cart Clustering Engine:** A clustering algorithm (e.g., K-Means or an LLM step) that segments the cart items into logical groups before inferring missions.
    *   *Example:* [Milk, Bread, Diapers, Baby Wipes] -> Group A: Breakfast, Group B: Baby Care.
*   **Multi-Mission UI:** UI enhancements to display multiple AI widgets smoothly, allowing users to swipe through or interact with multiple detected missions seamlessly without cluttering the cart.

---

## Appendix: MVP Deployment Strategy
**Goal:** Provide rapid, cost-free iteration and stakeholder testing.

*   **Platform:** **Vercel** (Serverless Deployment Platform).
*   **Why Vercel?** 
    *   It natively supports static, zero-dependency frontends like this Phase 1 & 2 MVP.
    *   It seamlessly scales to support Serverless Functions (API routes) in the future when we are ready to implement the real Backend Services (Node.js + Groq LLM integrations).
    *   Generates instant live URLs for rapid user feedback collection.
