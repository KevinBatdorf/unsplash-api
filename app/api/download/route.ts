import { NextRequest, NextResponse, after } from 'next/server'
import cors from '../../../lib/cors'

export async function OPTIONS(req: NextRequest) {
    return cors(req, new NextResponse(null))
}

const badRequest = (req: NextRequest) =>
    cors(req, NextResponse.json({}, { status: 400 }))

export async function POST(req: NextRequest) {
    let url: URL
    try {
        url = new URL(await req.text())
    } catch {
        return badRequest(req)
    }

    // Any other URL would receive the access key in the Authorization header.
    const isUnsplashDownload =
        url.origin === 'https://api.unsplash.com' &&
        /^\/photos\/[\w-]+\/download$/.test(url.pathname)
    if (!isUnsplashDownload) return badRequest(req)

    after(
        fetch(url, {
            method: 'GET',
            headers: {
                Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
            },
        }),
    )

    return cors(req, NextResponse.json({ success: true }, { status: 200 }))
}
