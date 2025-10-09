import { useEffect, useState } from "preact/compat";

type Lang = "en" | "he";

const STRINGS: Record<Lang, Record<string, string>> = {
    en: {
        title: "You're almost there!",
        intro: "You're connected to the device's Wi‑Fi. To access the full interface, open a full browser and visit",
        iosTitle: "iPhone / iPad (iOS)",
        iosSteps:
            "Tap the ••• (ellipsis) or Share menu and choose the option to continue without internet / 'Use Network As Is'. Then open Safari from your Home Screen. In Safari's address bar enter http://yuv.local and go.",
        androidTitle: "Android",
        androidSteps:
            "Tap the ••• (ellipsis) menu and choose the option to continue without internet / 'Use Network As Is'. Then open Chrome or your preferred browser, type http://yuv.local and go.",
        tipsTitle: "Quick tip",
        tips: "If the address doesn't work, try the device IP instead using: http://1.2.3.4",
        langEn: "English",
        langHe: "עברית",
    },
    he: {
        title: "עוד מעט סיימנו!",
        intro: "אתם מחוברים ל-Wi-Fi של המכשיר. כדי לגשת לממשק המלא, פתחו דפדפן מלא ובקרו בכתובת",
        iosTitle: "אייפון / אייפד (iOS)",
        iosSteps:
            "הקישו על תפריט ••• (אליפסיס) או על תפריט השיתוף ובחרו באפשרות להמשיך בלי אינטרנט / 'השתמש ברשת כמו שהיא'. לאחר מכן פתחו את Safari ממסך הבית. בשורת הכתובת של Safari הקלידו http://yuv.local ואשרו.",
        androidTitle: "אנדרואיד",
        androidSteps:
            "הקישו על תפריט ••• ובחרו באפשרות להמשיך בלי אינטרנט / 'השתמש ברשת כמו שהיא'. לאחר מכן פתחו את Chrome או את הדפדפן המועדף עליכם, הקלידו http://yuv.local ואשרו.",
        tipsTitle: "טיפ מהיר",
        tips: "אם הכתובת לא עובדת, נסו במקום זאת את כתובת ה-IP של המכשיר: http://1.2.3.4",
        langEn: "English",
        langHe: "עברית",
    },
};

export default function ExitCaptivePage() {
    const [lang, setLang] = useState<Lang>(() => {
        try {
            const stored = localStorage.getItem("yuv:lang");
            return (stored === "he" ? "he" : "en") as Lang;
        } catch {
            return "en";
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem("yuv:lang", lang);
        } catch {}
    }, [lang]);

    const t = (k: string) => STRINGS[lang][k] ?? "";

    return (
        <div
            className="max-w-2xl mx-auto p-4"
            dir={lang === "he" ? "rtl" : "ltr"}
        >
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold">{t("title")}</h2>
                <div className="inline-flex rounded-md bg-white/6 p-1">
                    <button
                        aria-pressed={lang === "en"}
                        onClick={() => setLang("en")}
                        className={`px-3 py-1 rounded-md text-sm ${
                            lang === "en" ? "bg-white/10" : "hover:bg-white/6"
                        }`}
                    >
                        {t("langEn")}
                    </button>
                    <button
                        aria-pressed={lang === "he"}
                        onClick={() => setLang("he")}
                        className={`ml-1 px-3 py-1 rounded-md text-sm ${
                            lang === "he" ? "bg-white/10" : "hover:bg-white/6"
                        }`}
                    >
                        {t("langHe")}
                    </button>
                </div>
            </div>

            <div className="bg-white/5 rounded-lg p-4 space-y-4">
                <p className="text-sm text-white/80">
                    {t("intro")}{" "}
                    <strong className="text-white">http://yuv.local</strong>.
                </p>

                <div className="space-y-4">
                    <div>
                        <h3 className="font-medium">{t("iosTitle")}</h3>
                        <p className="text-sm text-white/80">{t("iosSteps")}</p>
                    </div>

                    <div>
                        <h3 className="font-medium">{t("androidTitle")}</h3>
                        <p className="text-sm text-white/80">
                            {t("androidSteps")}
                        </p>
                    </div>

                    <div>
                        <h3 className="font-medium">{t("tipsTitle")}</h3>
                        <p className="text-sm text-white/80">{t("tips")}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
