
"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MessageSquare, TrendingUp, GraduationCap, Users, Brain, Zap } from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"

const avatars = [
  {
    id: "business-consultant",
    name: "Executive Business Consultant",
    description: "Strategic training and business case development specialist",
    image: "https://cdn.abacus.ai/images/a8929745-fc5b-4839-b638-24e0e184aa88.png",
    expertise: ["Strategic Planning", "Business Cases", "Leadership", "Decision Making"],
    sampleQuestion: "How should I present a business case for implementing new technology at my car wash company?",
    icon: TrendingUp,
    gradient: "from-blue-500 to-indigo-600"
  },
  {
    id: "finance-expert",
    name: "Finance Expert",
    description: "Specialized training for finance professionals across all industries",
    image: "https://cdn.abacus.ai/images/f1aa40a0-091d-498f-b573-2b55a79c93e4.png",
    expertise: ["Financial Analysis", "Budgeting", "Risk Management", "Cost Control"],
    sampleQuestion: "As Head of Finance at a car wash, how do I optimize our cash flow management?",
    icon: MessageSquare,
    gradient: "from-green-500 to-emerald-600"
  },
  {
    id: "general-instructor",
    name: "General eLearning Instructor",
    description: "Comprehensive educational content delivery across diverse topics",
    image: "https://cdn.abacus.ai/images/e7c9b31c-bb6d-42f0-87b8-452643939712.png",
    expertise: ["Communication", "Training Design", "Skill Development", "Knowledge Transfer"],
    sampleQuestion: "What are the best practices for training new employees in service industries?",
    icon: GraduationCap,
    gradient: "from-purple-500 to-pink-600"
  }
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100">
      {/* Hero Section */}
      <section className="relative py-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-center gap-2 mb-6">
              <Brain className="h-8 w-8 text-indigo-600" />
              <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                AI Avatar eLearning
              </h1>
            </div>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Experience next-generation learning with lifelike AI avatars that provide personalized, 
              contextual training tailored to your role and industry.
            </p>
            <div className="flex items-center justify-center gap-6 text-sm text-gray-500 mb-12">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-green-500" />
                <span>Sub-second responses</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-500" />
                <span>Role-specific content</span>
              </div>
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4 text-purple-500" />
                <span>Contextual AI learning</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Avatar Selection */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Choose Your Learning Avatar
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Each avatar specializes in different domains and adapts their teaching style to your specific role and industry context.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {avatars.map((avatar, index) => (
              <motion.div
                key={avatar.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 + index * 0.1 }}
              >
                <Card className="h-full hover:shadow-xl transition-all duration-300 hover:scale-[1.02] bg-white/80 backdrop-blur-sm">
                  <CardHeader className="text-center">
                    <div className={`w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-r ${avatar.gradient} p-1`}>
                      <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                        <Avatar className="h-16 w-16">
                          <AvatarImage src={avatar.image} alt={avatar.name} className="object-cover" />
                          <AvatarFallback>
                            <avatar.icon className="h-8 w-8" />
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    </div>
                    <CardTitle className="text-xl">{avatar.name}</CardTitle>
                    <CardDescription className="text-gray-600">
                      {avatar.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2 text-gray-900">Expertise Areas:</h4>
                        <div className="flex flex-wrap gap-2">
                          {avatar.expertise.map((skill) => (
                            <Badge key={skill} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <h4 className="font-medium mb-2 text-gray-900 text-sm">Sample Question:</h4>
                        <p className="text-sm text-gray-700 italic">
                          "{avatar.sampleQuestion}"
                        </p>
                      </div>

                      <Link href={`/chat/${avatar.id}`} className="w-full">
                        <Button className={`w-full bg-gradient-to-r ${avatar.gradient} hover:opacity-90 text-white`}>
                          Start Learning Session
                          <MessageSquare className="ml-2 h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-gray-500 border-t bg-white/50">
        <p>AI Avatar eLearning Demo - Contextual, Role-Based Learning Platform by Hamza</p>
      </footer>
    </div>
  )
}
