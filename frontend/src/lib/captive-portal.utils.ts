export function testUserAgentForCaptivePortal(
    ua = navigator.userAgent
): boolean {
    if (!ua) return false;
    // iOS/macOS captive sheet
    const appleCNA = /\bCaptiveNetwork(Support|Assistant)\b/i.test(ua);
    // Android captive portal app (not always present, but cheap to check)
    const androidCPL = /\bCaptivePortalLogin\b/i.test(ua);
    // Generic Android WebView hint (not definitive, but helps)
    const webViewish = /\bwv\b/i.test(ua);
    return appleCNA || androidCPL || webViewish;
}
