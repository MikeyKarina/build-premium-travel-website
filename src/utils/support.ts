export const SUPPORT_EVENT = 'trip-to-n:support';

export interface SupportRequest {
  message?: string;
  tab?: 'whatsapp' | 'advisor';
}

export function openSupportWidget(message = '', tab: SupportRequest['tab'] = 'whatsapp') {
  window.dispatchEvent(new CustomEvent<SupportRequest>(SUPPORT_EVENT, { detail: { message, tab } }));
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}