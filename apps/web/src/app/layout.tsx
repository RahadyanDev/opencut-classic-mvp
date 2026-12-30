import { ThemeProvider } from "next-themes";
import "./globals.css";
import { Toaster } from "../components/ui/sonner";
import { ChangelogNotification } from "@/changelog/components/changelog-notification";
import { TooltipProvider } from "../components/ui/tooltip";
import { baseMetaData } from "./metadata";
// Local-first: no build-time Google Fonts fetch (it also breaks offline/
// proxied builds). System sans stack until branding picks a vendored font.
const siteFont = { className: "" };

export const metadata = baseMetaData;

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" suppressHydrationWarning>
			<head>
			</head>
			<body className={`${siteFont.className} font-sans antialiased`}>
				<ThemeProvider
					attribute="class"
					defaultTheme="system"
					disableTransitionOnChange={true}
				>
					<TooltipProvider>
						<Toaster />
						{/* No analytics/telemetry: local-first fork. Upstream Databuddy script removed. */}
						{children}
					</TooltipProvider>
				</ThemeProvider>
			</body>
		</html>
	);
}
