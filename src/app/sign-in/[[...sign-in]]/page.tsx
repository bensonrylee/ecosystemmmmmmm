import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-blue-900 flex items-center justify-center">
      <SignIn 
        appearance={{
          elements: {
            formButtonPrimary: 'bg-gradient-to-r from-[#00FFAD] to-[#00D4FF] hover:scale-105 transition-transform',
            card: 'bg-black/50 backdrop-blur-xl border border-white/10',
            headerTitle: 'text-white',
            headerSubtitle: 'text-white/70',
            socialButtonsBlockButton: 'bg-white/10 border-white/20 text-white hover:bg-white/20',
            formFieldLabel: 'text-white/90',
            formFieldInput: 'bg-white/10 border-white/20 text-white',
            footerActionLink: 'text-[#00FFAD] hover:text-[#00D4FF]',
          }
        }}
      />
    </div>
  );
}