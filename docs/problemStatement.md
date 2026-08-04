# Zepto AI Shopping Assistant

## Project Overview

Build an AI-native feature inside the existing Zepto mobile application called **AI Shopping Assistant**.

The objective is to help users naturally discover relevant products from new categories while completing their existing shopping mission.

This should feel like a native Zepto feature rather than a separate application.

---

# Background

Quick commerce has become a routine shopping habit.

Most users repeatedly purchase groceries, snacks, beverages and household essentials.

Research across reviews, surveys and interviews revealed that users rarely explore new categories.

They open Zepto with a predefined shopping list, complete their purchase quickly and leave.

Even when users encounter unfamiliar products, they hesitate because they lack confidence in their quality and relevance.

This results in repetitive shopping behaviour and low cross-category adoption.

---

# Problem Statement

Routine shoppers use Zepto as a task-completion tool rather than a discovery platform.

They focus on completing their immediate shopping mission, which limits awareness of adjacent needs.

When they do encounter unfamiliar products, insufficient trust (ratings, reviews and brand familiarity) discourages experimentation.

As a result, users repeatedly purchase from familiar categories, preventing Zepto from increasing monthly cross-category purchases.

---

# Business Goal

Increase the percentage of Monthly Active Customers who purchase products from at least one new category every month.

Examples

• Grocery → Personal Care

• Snacks → Health & Wellness

• Household → Kitchen Storage

• Dairy → Beverages

---

# Solution

Introduce an AI-powered shopping assistant called **AI Shopping Assistant**.

AI Shopping Assistant is embedded directly inside the Cart page.

Instead of recommending products using simple "Frequently Bought Together" rules, AI Shopping Assistant understands the customer's shopping mission and recommends relevant products from adjacent categories.

Every recommendation explains why it is relevant and provides trust signals that help users confidently try new categories.

AI Shopping Assistant should feel like a shopping assistant rather than an advertising widget.

---

# User Flow

1. User opens Zepto.

2. User searches or browses normally.

3. User adds products to cart.

4. Once the cart contains at least two products, AI Shopping Assistant appears automatically inside the cart.

5. AI analyses

- Cart contents
- Purchase history
- Shopping frequency
- Time of day
- Seasonal context

6. AI predicts the shopping mission.

Example

Milk

Bread

Eggs

↓

Preparing Breakfast

7. AI recommends products from adjacent categories.

8. Every recommendation contains

- Product image
- Product name
- Category badge
- Rating
- Reviews
- Bestseller badge
- AI explanation
- Price
- Add button

9. User can

- Add individual products
- Add all suggestions
- Dismiss recommendations

10. Recommendations refresh dynamically whenever the cart changes.

---

# Example Experience

Current Cart

• Milk

• Bread

• Eggs

AI Shopping Assistant

🍳 Looks like you're preparing breakfast.

Recommended Products

☕

Coffee

Category

Beverages

⭐ 4.8

12K Reviews

Why?

Frequently purchased by customers preparing breakfast.

＋ Add

🍓

Fresh Fruits

Category

Fresh Produce

⭐ 4.7

Best Seller

Why?

Completes a healthy breakfast.

＋ Add

🧻

Kitchen Towels

Category

Household

⭐ 4.8

Why?

Often purchased with weekly grocery shopping.

＋ Add

🍯

Honey

Category

Pantry

⭐ 4.9

Why?

Popular breakfast companion.

＋ Add

Primary Button

✨ Add All Suggestions

Secondary Button

Not Relevant

---

# AI Workflow

AI Shopping Assistant should simulate an AI-native recommendation workflow.

Current Cart

↓

Mission Detection

↓

Identify Shopping Intent

↓

Retrieve Product Catalog

↓

Find Adjacent Categories

↓

Rank Products

↓

Generate AI Explanation

↓

Display Recommendations

↓

User Feedback

↓

Improve Future Recommendations

---

# AI Logic

AI Shopping Assistant should infer the shopping mission using

- Cart contents
- Purchase history
- Shopping frequency
- Time
- Seasonality
- Previously explored categories

Recommendation priorities

1. Relevant to current mission

2. Adjacent category

3. Category not recently purchased

4. Highly rated products

5. Best sellers

6. High inventory availability

Avoid recommending unrelated products.

Never recommend random categories simply to increase basket size.

---

# Why AI is Needed

Traditional recommendation systems recommend products based on product similarity or frequently bought together rules.

AI Shopping Assistant reasons about user intent.

It predicts

"What is this customer trying to accomplish?"

Then recommends products that complete the mission while encouraging relevant category discovery.

The AI also generates personalized explanations that increase confidence before purchase.

---

# Design Requirements

Maintain Zepto's existing design language.

Primary colour

Purple

Style

Minimal

Modern

Premium

Rounded cards

Soft shadows

Large whitespace

The AI card should appear naturally between Cart Items and Checkout Summary.

Do not use popups.

The feature should feel like a built-in Zepto capability.

---

# Success Metrics

Primary Metrics

• Monthly Active Customers purchasing from at least one new category

• Cross-category conversion rate

• Recommendation acceptance rate

• AI-generated product additions

Secondary Metrics

• Average Order Value

• Items per Order

• Recommendation click-through rate

Guardrail Metrics

• Checkout completion rate

• Cart abandonment

• Recommendation dismissal rate

---

# AI Evaluation Metrics

Measure AI quality using

• Mission detection accuracy

• Recommendation relevance

• Category diversity

• Novelty score

• Explanation usefulness

• Recommendation acceptance rate

• False positive recommendation rate

---

# Future Improvements

Phase 2

AI Shopping Assistant learns from accepted and rejected recommendations.

Phase 3

Recognize recurring shopping goals such as

- Fitness
- New Parent
- Pet Owner
- Healthy Lifestyle

Phase 4

Use festivals, weather and seasonal events to personalize recommendations.

Phase 5

Support multiple shopping missions within a single cart.

---

# MVP Scope

The MVP should be a functional prototype inside the Zepto application.

The prototype must demonstrate

• AI-powered mission detection

• Dynamic recommendation generation

• Personalized explanations

• Cross-category recommendations

• Realistic shopping interactions

• Production-quality UI

This prototype should be deployable as a web application suitable for product demonstration and portfolio presentation.