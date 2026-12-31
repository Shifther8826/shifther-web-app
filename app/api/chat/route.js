import OpenAI from "openai";
import { auth } from "@clerk/nextjs/server";

export const dynamic = "force-dynamic";

function respond(data, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
    },
  });
}

export async function POST(req) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return respond({
        reply: "Please sign in to continue.",
      }, 401);
    }

    const body = await req.json().catch(() => null);
    const messages = body?.messages;

    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > 30 ||
      messages.some(
        (message) =>
          !message ||
          !["user", "assistant"].includes(message.role) ||
          typeof message.content !== "string" ||
          !message.content.trim() ||
          message.content.length > 4000
      )
    ) {
      return respond({
        reply: "Please submit a valid message or start a new conversation.",
      }, 400);
    }

    const totalLength = messages.reduce(
      (total, message) => total + message.content.length,
      0
    );

    if (totalLength > 24000) {
      return respond({
        reply: "This conversation is too long. Please start a new conversation.",
      }, 400);
    }

    if (!process.env.OPENAI_API_KEY) {
      return respond({
        reply: "The assistant is temporarily unavailable.",
      }, 503);
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      timeout: 30000,
      maxRetries: 0,
    });

    const systemPrompt =
      process.env.BUILDER_SYSTEM_PROMPT ||
      "You are the Ascent & Becoming Institute Builder Assistant. Guide users through building their applications one step at a time with clarity, patience, and practical instructions.";

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 1000,
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        ...messages.map((message) => ({
          role: message.role,
          content: message.content,
        })),
      ],
    });

    return respond({
      reply:
        completion.choices[0]?.message?.content ||
        "Please try again.",
    });

  } catch (error) {
    console.error("Builder Assistant request failed.");

    return respond({
      reply: "Something went wrong. Please try again later.",
    }, 500);
  }
}
