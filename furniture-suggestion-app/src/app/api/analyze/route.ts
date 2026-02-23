import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY が設定されていません。.env.local に追加してください。" },
      { status: 500 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("image") as File | null;
    if (!file) {
      return NextResponse.json(
        { error: "画像が送信されていません。" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const mime = file.type || "image/jpeg";
    const dataUrl = `data:${mime};base64,${base64}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      max_tokens: 1500,
      messages: [
        {
          role: "system",
          content: `あなたはインテリアコーディネーターです。ユーザーが送る部屋の写真を見て、日本語で以下2点をアドバイスしてください。

1. **購入をおすすめする家具**
   - 写真から読み取れる部屋の雰囲気・サイズ・既存の家具に合わせて、追加するとよい家具を具体的に提案する（ソファ、テーブル、照明、ラグ、棚など）。色・サイズの目安も簡潔に。

2. **今ある家具の配置アドバイス**
   - 写真に写っている家具の配置をどう変えると使いやすく・見た目がよくなるか、具体的に提案する（動かす位置、向き、まとめ方など）。

回答は見出しと箇条書きで整理し、親しみやすい口調で書いてください。`,
        },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: dataUrl },
            },
          ],
        },
      ],
    });

    const text = response.choices[0]?.message?.content ?? "分析結果を取得できませんでした。";
    return NextResponse.json({ result: text });
  } catch (err) {
    console.error("Analyze error:", err);
    const message = err instanceof Error ? err.message : "分析中にエラーが発生しました。";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
