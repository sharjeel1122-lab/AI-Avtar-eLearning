
import { notFound } from "next/navigation"
import { AvatarChatInterface } from "./_components/avatar-chat-interface"

const avatarData = {
  "business-consultant": {
    id: "business-consultant",
    name: "Executive Business Consultant",
    description: "Strategic training and business case development specialist",
    image: "https://cdn.abacus.ai/images/a8929745-fc5b-4839-b638-24e0e184aa88.png",
    expertise: ["Strategic Planning", "Business Cases", "Leadership", "Decision Making"],
    gradient: "from-blue-500 to-indigo-600",
    welcomeMessage: "Hey! I'm your business strategy partner. What's your role and industry? Let's talk real solutions that work."
  },
  "finance-expert": {
    id: "finance-expert", 
    name: "Finance Expert",
    description: "Specialized training for finance professionals across all industries",
    image: "https://cdn.abacus.ai/images/f1aa40a0-091d-498f-b573-2b55a79c93e4.png",
    expertise: ["Financial Analysis", "Budgeting", "Risk Management", "Cost Control"],
    gradient: "from-green-500 to-emerald-600",
    welcomeMessage: "Hi! I'm your finance buddy. Tell me your role and industry - I'll give you practical financial advice that actually works."
  },
  "general-instructor": {
    id: "general-instructor",
    name: "General eLearning Instructor", 
    description: "Comprehensive educational content delivery across diverse topics",
    image: "https://cdn.abacus.ai/images/e7c9b31c-bb6d-42f0-87b8-452643939712.png",
    expertise: ["Communication", "Training Design", "Skill Development", "Knowledge Transfer"],
    gradient: "from-purple-500 to-pink-600",
    welcomeMessage: "Hey! I'm your learning coach. What do you want to master? I'll make it click fast and easy."
  }
}

interface ChatPageProps {
  params: {
    avatarId: string
  }
}

export default function ChatPage({ params }: ChatPageProps) {
  const avatar = avatarData[params.avatarId as keyof typeof avatarData]
  
  if (!avatar) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100">
      <AvatarChatInterface avatar={avatar} />
    </div>
  )
}

export function generateStaticParams() {
  return Object.keys(avatarData).map((avatarId) => ({
    avatarId,
  }))
}

export const dynamic = "force-static"
