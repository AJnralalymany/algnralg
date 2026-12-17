
import fetch from "node-fetch"

let handler = async (m, { conn, args }) => {
    let query = "اكتب نصًا لتوليد الصورة.\nمثال: .dirlia hello world"
    let text

    if (args.length >= 1) {
        text = args.join(" ")
    } else if (m.quoted && m.quoted.text) {
        text = m.quoted.text
    } else {
        return m.reply(query)
    }

    try {
        await m.reply(wait)

        const img = await Draw(text)

        await conn.sendFile(
            m.chat,
            img,
            "image.png",
            "*[ Result ]*\n" + text,
            m
        )
    } catch (e) {
        console.error(e)
        await m.reply("حدث خطأ أثناء توليد الصورة، حاول مرة أخرى.")
    }
}

handler.help = ["dirlia"]
handler.tags = ["misc"]
handler.command = /^(dirlia)$/i

export default handler

async function Draw(prompt) {
    const token = process.env.HF_TOKEN

    if (!token) {
        throw new Error("HF_TOKEN is not configured")
    }

    const response = await fetch(
        "https://api-inference.huggingface.co/models/prompthero/openjourney-v2",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ inputs: prompt })
        }
    )

    if (!response.ok) {
        throw new Error(`Hugging Face Error: ${response.status}`)
    }

    const arrayBuffer = await response.arrayBuffer()
    return Buffer.from(arrayBuffer)
}
