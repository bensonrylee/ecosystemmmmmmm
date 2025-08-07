import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { FloatingNav } from "@/components/ui/navigation/FloatingNav";
import { User, Briefcase, Calendar, MessageCircle, Settings, Star } from "lucide-react";

export default async function DashboardPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-blue-900">
      <FloatingNav />
      
      <div className="container mx-auto px-4 pt-24 pb-8">
        <h1 className="text-3xl font-bold mb-8">
          Welcome to your <span className="neon-text">Dashboard</span>
        </h1>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-2">
              <Briefcase className="text-[#00FFAD]" size={24} />
              <span className="text-2xl font-bold">12</span>
            </div>
            <p className="text-sm text-white/70">Active Services</p>
          </div>
          
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-2">
              <Calendar className="text-[#00D4FF]" size={24} />
              <span className="text-2xl font-bold">5</span>
            </div>
            <p className="text-sm text-white/70">Upcoming Bookings</p>
          </div>
          
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-2">
              <MessageCircle className="text-[#B47EFF]" size={24} />
              <span className="text-2xl font-bold">3</span>
            </div>
            <p className="text-sm text-white/70">New Messages</p>
          </div>
          
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-2">
              <Star className="text-yellow-400" size={24} />
              <span className="text-2xl font-bold">4.9</span>
            </div>
            <p className="text-sm text-white/70">Average Rating</p>
          </div>
        </div>
        
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-card p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <User size={20} />
              Quick Actions
            </h2>
            <div className="space-y-3">
              <button className="w-full button-primary text-left">
                Create New Service
              </button>
              <button className="w-full button-secondary text-left">
                Browse Requests
              </button>
              <button className="w-full button-secondary text-left">
                Update Availability
              </button>
            </div>
          </div>
          
          <div className="glass-card p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Settings size={20} />
              Account Settings
            </h2>
            <div className="space-y-3">
              <button className="w-full glass-button text-left">
                Edit Profile
              </button>
              <button className="w-full glass-button text-left">
                Payment Methods
              </button>
              <button className="w-full glass-button text-left">
                Verification Status
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}