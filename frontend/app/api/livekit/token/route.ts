import { randomUUID } from "node:crypto";

import { AccessToken } from "livekit-server-sdk";
import { NextResponse } from "next/server";
import { z } from "zod";

import { getServerEnv } from "@/lib/config";

const tokenRequestSchema = z.object({
  roomName: z.string().min(1).max(128),
  participantName: z.string().min(1).max(128).default("Guest"),
});

export async function POST(request: Request) {
  try {
    const env = getServerEnv();
    const body = tokenRequestSchema.parse(await request.json());
    const identity = `web-${randomUUID()}`;

    const token = new AccessToken(env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET, {
      identity,
      name: body.participantName,
      metadata: JSON.stringify({
        app: "voiceanswer-web",
      }),
    });

    token.addGrant({
      room: body.roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    });

    return NextResponse.json({
      serverUrl: env.LIVEKIT_URL,
      participantToken: await token.toJwt(),
      roomName: body.roomName,
      participantIdentity: identity,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to generate a LiveKit token.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
