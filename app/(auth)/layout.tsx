export default function AuthLayout({children}: {children: React.ReactNode}) {
    return (
        <div className="flex min-h-screen font-bold flex-col items-center justify-between p-24">
            {children}
        </div>
    )
}