import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/components/theme-provider";
import { AppHeader } from "@/components/app-header";
import { ToastProvider } from "@/components/toast-provider";
import { SidebarWrapper } from "@/components/sidebar-wrapper";
import "./globals.css";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
});

const geistMono = Geist_Mono({
    subsets: ["latin"],
    variable: "--font-geist-mono",
});

export const metadata: Metadata = {
    title: "PayPal 3DS 测试工程",
    description:
        "基于 Next.js 构建的 PayPal 3D Secure 卡支付测试工程，覆盖所有 3DS 验证场景",
    generator: "petro",
    icons: {
        icon: [
            {
                url: "/icon.svg",
                type: "image/svg+xml",
            },
            {
                url: "/icon-dark.svg", // Dark icon for light mode
                media: "(prefers-color-scheme: light)",
            },
            {
                url: "/icon-white.svg", // White icon for dark mode
                media: "(prefers-color-scheme: dark)",
            },
        ],
    },
};

export const viewport: Viewport = {
    themeColor: "#10B981",
    width: "device-width",
    initialScale: 1,
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="zh-CN"
            className={`${inter.variable} ${geistMono.variable}`}
            suppressHydrationWarning
        >
            <body className="font-sans antialiased">
                <ThemeProvider
                    attribute="class"
                    defaultTheme="dark"
                    enableSystem={false}
                    disableTransitionOnChange
                >
                    <div className="flex min-h-screen bg-background text-foreground">
                        <SidebarWrapper />
                        <div className="flex flex-1 flex-col">
                            <AppHeader />
                            <main className="flex-1 overflow-auto">
                                {children}
                            </main>
                        </div>
                    </div>
                    <ToastProvider />
                </ThemeProvider>
                <Analytics />
            </body>
        </html>
    );
}
