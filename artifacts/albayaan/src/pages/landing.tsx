import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Play, Sparkles, Star, ChevronRight, Globe, Code, PenTool, Book } from "lucide-react";
import { useGetFeaturedTeachers, useGetFeaturedCourses, useGetCourseCategories, useListTestimonials } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Landing() {
  const { data: featuredTeachers, isLoading: isLoadingTeachers } = useGetFeaturedTeachers();
  const { data: featuredCourses, isLoading: isLoadingCourses } = useGetFeaturedCourses();
  const { data: categories, isLoading: isLoadingCategories } = useGetCourseCategories();
  const { data: testimonials, isLoading: isLoadingTestimonials } = useListTestimonials();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img 
              src="/images/hero-bg.png" 
              alt="Space tech background" 
              className="w-full h-full object-cover opacity-40 mix-blend-screen"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/95 to-background" />
          </div>
          
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <Badge className="bg-primary/20 text-primary border-primary/30 hover:bg-primary/30 mb-6 px-4 py-1.5 text-sm rounded-full">
                  <Sparkles className="h-4 w-4 mr-2" /> The Future of Education
                </Badge>
                <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
                  Learn Any Skill with <br/>
                  <span className="text-gradient">AI Teachers</span>
                </h1>
                <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
                  A premium educational platform for the diaspora. Master languages, coding, business, and theology with hyper-realistic AI instructors that adapt to your pace.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Link href="/auth/signup">
                    <Button size="lg" className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary/90 h-14 px-8 text-lg rounded-full">
                      Start Learning
                    </Button>
                  </Link>
                  <Button size="lg" variant="outline" className="w-full sm:w-auto border-primary/50 text-primary hover:bg-primary/10 h-14 px-8 text-lg rounded-full">
                    <Play className="h-5 w-5 mr-2" /> Watch Demo
                  </Button>
                </div>
              </motion.div>
            </div>

            {/* Floating avatars preview */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mt-20 relative max-w-5xl mx-auto h-64 md:h-80"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
              
              <div className="absolute left-[10%] top-[20%] animate-[float_6s_ease-in-out_infinite]">
                <Avatar className="h-20 w-20 border-2 border-primary/40 shadow-xl shadow-primary/20">
                  <AvatarImage src="/images/teacher-english.png" />
                  <AvatarFallback>EN</AvatarFallback>
                </Avatar>
              </div>
              <div className="absolute left-[30%] top-[40%] animate-[float_8s_ease-in-out_infinite_1s]">
                <Avatar className="h-16 w-16 border-2 border-primary/40 shadow-xl shadow-primary/20">
                  <AvatarImage src="/images/teacher-quran.png" />
                  <AvatarFallback>QU</AvatarFallback>
                </Avatar>
              </div>
              <div className="absolute left-[50%] top-[10%] -translate-x-1/2 animate-[float_7s_ease-in-out_infinite_0.5s]">
                <Avatar className="h-24 w-24 border-2 border-primary shadow-2xl shadow-primary/30">
                  <AvatarImage src="/images/teacher-programming.png" />
                  <AvatarFallback>PR</AvatarFallback>
                </Avatar>
              </div>
              <div className="absolute right-[30%] top-[35%] animate-[float_6.5s_ease-in-out_infinite_1.5s]">
                <Avatar className="h-20 w-20 border-2 border-primary/40 shadow-xl shadow-primary/20">
                  <AvatarImage src="/images/teacher-business.png" />
                  <AvatarFallback>BU</AvatarFallback>
                </Avatar>
              </div>
              <div className="absolute right-[10%] top-[15%] animate-[float_7.5s_ease-in-out_infinite_2s]">
                <Avatar className="h-16 w-16 border-2 border-primary/40 shadow-xl shadow-primary/20">
                  <AvatarImage src="/images/teacher-design.png" />
                  <AvatarFallback>GD</AvatarFallback>
                </Avatar>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Featured Teachers Section */}
        <section className="py-24 bg-card/30 relative">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Meet Your Brilliant Instructors</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">Learn from specialized AI avatars that feel completely human, available 24/7 in multiple languages.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {isLoadingTeachers ? (
                Array(4).fill(0).map((_, i) => (
                  <Skeleton key={i} className="h-80 rounded-xl bg-card border border-border" />
                ))
              ) : featuredTeachers?.slice(0, 4).map((teacher, index) => (
                <motion.div
                  key={teacher.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Card className="glass-card overflow-hidden h-full border-primary/20 hover:border-primary/50 transition-all duration-300 group">
                    <div className="h-48 overflow-hidden relative">
                      <img 
                        src={teacher.avatarUrl} 
                        alt={teacher.name} 
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent opacity-80" />
                      <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground border-none">
                        {teacher.rating} <Star className="w-3 h-3 ml-1 fill-current" />
                      </Badge>
                    </div>
                    <CardContent className="p-5 relative -mt-8">
                      <h3 className="text-xl font-bold mb-1">{teacher.name}</h3>
                      <p className="text-primary text-sm font-medium mb-3">{teacher.subject}</p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {teacher.languages.map((lang, i) => (
                          <span key={i} className="text-xs px-2 py-1 rounded-md bg-secondary text-secondary-foreground">
                            {lang}
                          </span>
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">{teacher.bio}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            
            <div className="text-center mt-10">
              <Link href="/teachers">
                <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10">
                  View All Teachers <ChevronRight className="ml-1 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute top-1/2 left-0 w-96 h-96 bg-primary/5 rounded-full blur-[100px] -translate-y-1/2" />
          <div className="container mx-auto px-4 relative z-10">
            <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">Explore Top Categories</h2>
                <p className="text-muted-foreground max-w-xl">Whether you want to learn a new language, master coding, or study theology, we have the perfect course.</p>
              </div>
              <Link href="/courses">
                <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10">
                  Browse Catalog
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {isLoadingCategories ? (
                Array(4).fill(0).map((_, i) => (
                  <Skeleton key={i} className="h-40 rounded-xl bg-card border border-border" />
                ))
              ) : categories?.map((cat, index) => {
                const icons: Record<string, any> = {
                  'Language': Globe,
                  'Technology': Code,
                  'Design': PenTool,
                  'Theology': Book
                };
                const Icon = icons[cat.icon] || Book;
                
                return (
                  <motion.div
                    key={cat.name}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                  >
                    <Link href={`/courses?category=${cat.name}`}>
                      <Card className="glass-card hover:bg-secondary/80 transition-colors cursor-pointer h-full border-border/50 hover:border-primary/40">
                        <CardContent className="p-6 flex flex-col items-center text-center">
                          <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                            <Icon className="w-8 h-8" />
                          </div>
                          <h3 className="text-lg font-bold mb-1">{cat.name}</h3>
                          <p className="text-sm text-muted-foreground">{cat.count} Courses</p>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

      </main>
      
      <Footer />
    </div>
  );
}
