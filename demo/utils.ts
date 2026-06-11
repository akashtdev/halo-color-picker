export async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (_e) {
    console.error('Failed to copy text to clipboard');
  }
}
