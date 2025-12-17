# AI Configuration Integration Guide

## Current Status: ⚠️ Configuration NOT Applied

The AI configuration settings you can now manage through the UI are **stored in the database but NOT yet used** by the AI response generation logic.

---

## What's Currently Happening

### 1. **AI Personality Settings** (Stored but not used)

- ✅ Saved to database: `aiPersonalityPrompt`, `aiFormality`, `aiEmpathy`, etc.
- ❌ **NOT used** when generating responses
- Current behavior: Uses hardcoded system prompt (see below)

### 2. **AI Response Settings** (Stored but not used)

- ✅ Saved to database: `aiAutoReplyEmail`, `aiConfidenceThreshold`, `aiRestrictedTopics`, etc.
- ❌ **NOT used** for auto-reply logic
- Current behavior: No auto-reply system implemented yet

### 3. **Training Sources** (Stored but not used)

- ✅ Saved to database: Documents, URLs, text content
- ❌ **NOT used** as context for AI responses
- Current behavior: AI doesn't have access to knowledge base

---

## Current Hardcoded System Prompt

Location: `/backend/src/ai/agents/response/index.ts` (line 9-18)

```typescript
const systemPrompt = `You are an expert customer support agent. Your role is to draft professional, empathetic, and helpful responses to customers. 
When drafting a response:
- Be clear, concise, and professional
- Show empathy and understanding
- Address the customer's concerns directly
- Provide actionable solutions when possible
- Match the tone to the customer's sentiment
- Use appropriate language for the communication channel
- Ensure the response is appropriate for the ticket context and conversation history
- Consider all threads and messages in the ticket to understand the full context`;
```

This is **completely ignoring** the custom personality prompt from the database!

---

## What Needs to Be Implemented

### Phase 1: Apply Personality Configuration ⭐ HIGH PRIORITY

**File to modify:** `/backend/src/ai/agents/response/index.ts`

#### Changes needed:

1. **Fetch organization settings** in `createResponseAgent()`:

```typescript
export const createResponseAgent = async (
  ticketsService: TicketsService,
  threadsService: ThreadsService,
  configService: ConfigService,
  organizationsService: OrganizationsService, // ADD THIS
  userId: string,
  userRole: UserRole,
  organizationId: string
) => {
  // Fetch organization AI settings
  const org = await organizationsService.findOne(organizationId);

  // Build dynamic system prompt
  const systemPrompt = buildSystemPrompt(org);

  // ... rest of code
};
```

2. **Create dynamic prompt builder**:

```typescript
function buildSystemPrompt(org: Organization): string {
  // Use custom prompt if provided, otherwise use default
  let basePrompt = org.aiPersonalityPrompt || DEFAULT_SYSTEM_PROMPT;

  // Add tone modifiers based on settings
  const toneInstructions = [];

  // Formality (0-100)
  if (org.aiFormality < 30) {
    toneInstructions.push("- Use casual, conversational language");
  } else if (org.aiFormality > 70) {
    toneInstructions.push("- Maintain formal, professional tone");
    toneInstructions.push("- Avoid contractions and casual expressions");
  }

  // Empathy (0-100)
  if (org.aiEmpathy > 70) {
    toneInstructions.push("- Show high empathy and emotional understanding");
    toneInstructions.push("- Acknowledge customer feelings first");
  }

  // Response length (0-100)
  if (org.aiResponseLength < 30) {
    toneInstructions.push("- Keep responses brief and concise");
  } else if (org.aiResponseLength > 70) {
    toneInstructions.push("- Provide detailed, comprehensive responses");
  }

  // Emojis
  if (org.aiUseEmojis) {
    toneInstructions.push(
      "- Use appropriate emojis to convey warmth (✨, 😊, 👍)"
    );
  } else {
    toneInstructions.push("- Do not use emojis");
  }

  // Greetings
  if (!org.aiIncludeGreetings) {
    toneInstructions.push("- Skip greetings, get straight to the point");
  }

  // Vocabulary
  if (org.aiWordsToUse) {
    toneInstructions.push(`- Prefer these phrases: ${org.aiWordsToUse}`);
  }
  if (org.aiWordsToAvoid) {
    toneInstructions.push(`- Avoid these phrases: ${org.aiWordsToAvoid}`);
  }

  // Combine everything
  return `${basePrompt}\n\n# TONE GUIDELINES\n${toneInstructions.join("\n")}`;
}
```

3. **Update AI controller** to pass OrganizationsService:

```typescript
// In ai.controller.ts
async draftResponse(@Body() body: DraftResponseDto, @Request() req) {
  return await draftResponse(
    body.ticketId,
    this.ticketsService,
    this.threadsService,
    this.configService,
    this.organizationsService, // ADD THIS
    req.user.userId,
    req.user.role,
    req.user.organizationId,
    body.context,
  );
}
```

---

### Phase 2: Implement Auto-Reply Logic ⭐ MEDIUM PRIORITY

**New file needed:** `/backend/src/ai/auto-reply.service.ts`

#### What it should do:

1. **Listen for new tickets** (via event or webhook)
2. **Check if auto-reply is enabled** for the channel:

   ```typescript
   if (ticket.channel === "email" && !org.aiAutoReplyEmail) return;
   if (ticket.channel === "chat" && !org.aiAutoReplyLiveChat) return;
   ```

3. **Check restricted topics**:

   ```typescript
   const isRestricted = org.aiRestrictedTopics.some(
     (topic) =>
       ticket.subject.toLowerCase().includes(topic.toLowerCase()) ||
       ticket.description.toLowerCase().includes(topic.toLowerCase())
   );
   if (isRestricted) return; // Don't auto-reply
   ```

4. **Generate response with confidence score**:

   ```typescript
   const { response, confidence } = await generateResponseWithConfidence(
     ticket
   );
   ```

5. **Check confidence threshold**:

   ```typescript
   if (confidence < org.aiConfidenceThreshold) {
     // Don't auto-reply, assign to human agent instead
     await assignToAgent(ticket);
     return;
   }
   ```

6. **Send auto-reply**:
   ```typescript
   await sendResponse(ticket, response);
   ```

---

### Phase 3: Integrate Training Sources (RAG) ⭐ LOW PRIORITY

**What's needed:**

1. **Vector database** (e.g., Pinecone, Weaviate, or Chroma)
2. **Embedding generation** for training sources
3. **Retrieval-Augmented Generation (RAG)**:

   ```typescript
   // When generating response:
   const relevantDocs = await vectorDB.search(ticket.description);
   const context = relevantDocs.map((doc) => doc.content).join("\n\n");

   const promptWithContext = `
   ${systemPrompt}
   
   # KNOWLEDGE BASE CONTEXT
   ${context}
   
   # TICKET
   ${ticket.description}
   `;
   ```

---

## Implementation Priority

### 🔴 **CRITICAL** (Do First):

1. ✅ **Apply personality configuration** to AI responses
   - This makes the UI settings actually work
   - Relatively easy to implement
   - High user impact

### 🟡 **IMPORTANT** (Do Second):

2. ⏳ **Implement auto-reply logic**
   - Requires more infrastructure (event system, confidence scoring)
   - High business value
   - Medium complexity

### 🟢 **NICE TO HAVE** (Do Later):

3. ⏳ **Integrate training sources (RAG)**
   - Requires vector database setup
   - Complex implementation
   - High technical value

---

## Quick Win: Minimal Implementation

If you want to see immediate results, here's the **minimal change** needed:

**File:** `/backend/src/ai/agents/response/index.ts`

```typescript
// Add this parameter
export const createResponseAgent = async (
  // ... existing params
  organizationId: string,
  organizationsService: OrganizationsService // NEW
) => {
  // Fetch org settings
  const org = await organizationsService.findOne(organizationId);

  // Use custom prompt if available
  const systemPrompt = org.aiPersonalityPrompt || DEFAULT_SYSTEM_PROMPT;

  // ... rest of existing code
  return createAgent({
    model,
    tools: [getTicketData],
    systemPrompt, // Now uses custom prompt!
  });
};
```

This **one change** would make the personality prompt setting actually work!

---

## Testing After Implementation

### Test Personality Settings:

1. Set custom personality prompt in UI
2. Generate a draft response
3. Verify response matches the personality

### Test Auto-Reply:

1. Enable auto-reply for email
2. Set confidence threshold to 85%
3. Add "Billing" to restricted topics
4. Create test tickets and verify:
   - Auto-replies on high-confidence tickets
   - No auto-reply on billing tickets
   - No auto-reply on low-confidence tickets

### Test Training Sources:

1. Add a document to knowledge base
2. Ask a question related to that document
3. Verify AI uses information from the document

---

## Summary

**Current State:**

- ✅ UI works perfectly
- ✅ Settings save to database
- ❌ **Settings are ignored by AI**

**Next Steps:**

1. Modify `response/index.ts` to use organization settings
2. Implement auto-reply service
3. Add RAG for training sources

**Estimated Effort:**

- Phase 1 (Personality): **2-4 hours**
- Phase 2 (Auto-reply): **1-2 days**
- Phase 3 (RAG): **3-5 days**
