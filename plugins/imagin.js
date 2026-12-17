
import fetch from "node-fetch"

let handler = async (m, { conn, args }) => {
    let query = "مثال:\n.imagin girl & man"
    let text

    if (args.length >= 1) {
        text = args.join(" ")
        await m.reply(`لنرى هل سيتمكن البوت من رسم "${text}"...`)
    } else if (m.quoted && m.quoted.text) {
        text = m.quoted.text
        await m.reply(`جاري إنشاء صورة من النص: "${text}"`)
    } else {
        return m.reply(query)
    }

    try {
        await m.reply("🇾🇪")
        const img = await Draw(text)

        await conn.sendFile(
            m.chat,
            img,
            "image.png",
            `نتيجة إنشاء الصورة:\n${text}`,
            m
        )
    } catch (e) {
        console.error(e)
        await m.reply("حدث خطأ أثناء إنشاء الصورة، حاول مرة أخرى.")
    }
}

handler.help = ["imagin"]
handler.tags = ["ai"]
handler.command = /^imagin$/i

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
