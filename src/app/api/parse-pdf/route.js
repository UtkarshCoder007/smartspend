import { NextResponse } from "next/server";
import { PdfReader } from "pdfreader"; // <-- 1. Import the new library

// We don't need 'export const runtime' anymore because
// this library is Node.js-safe by default.

/**
 * pdfreader uses callbacks, so we wrap it in a Promise
 * to use it with async/await.
 */
function parsePdfBuffer(fileBuffer) {
  return new Promise((resolve, reject) => {
    let allText = "";
    
    new PdfReader().parseBuffer(fileBuffer, (err, item) => {
      if (err) {
        // On error, reject the promise
        reject(err);
      } else if (!item) {
        // On end of file (!item), resolve the promise
        // with the accumulated text.
        resolve(allText);
      } else if (item.text) {
        // If it's a text item, add it to our string.
        allText += item.text + " "; // Add a space for separation
      }
    });
  });
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("pdf-file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No pdf file provided." },
        { status: 400 }
      );
    }
    const fileBuffer = Buffer.from(await file.arrayBuffer());

    // --- 2. Use our new promise-based function ---
    const text = await parsePdfBuffer(fileBuffer);

    return NextResponse.json({
      text: text,
      fileName: file.name,
    });
    
  } catch (err) {
    console.error("PDF Parsing Error: ", err);
    return NextResponse.json(
      { error: "Failed to parse PDF", details: err.message },
      { status: 500 }
    );
  }
}