import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Search, Filter, BookOpen, Clock, BarChart, User, Star } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useListCourses, useGetCourseCategories } from "@workspace/api-client-react";

export default function Courses() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: categories, isLoading: isLoadingCategories } = useGetCourseCategories();
  const { data: courses, isLoading: isLoadingCourses } = useListCourses({
    category: activeCategory !== "All" ? activeCategory : undefined
  });

  const filteredCourses = courses?.filter(course => 
    course.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    course.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout activePath="/courses">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Course Catalog</h1>
            <p className="text-muted-foreground">Discover new skills with our AI teachers</p>
          </div>
          
          <div className="w-full md:w-auto flex gap-3">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search courses..." 
                className="pl-9 bg-card border-border focus-visible:ring-primary"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="outline" className="shrink-0 bg-card border-border">
              <Filter className="h-4 w-4 mr-2" /> Filters
            </Button>
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
          <Button 
            variant={activeCategory === "All" ? "default" : "outline"}
            className={activeCategory === "All" ? "bg-primary text-primary-foreground hover:bg-primary/90 rounded-full" : "rounded-full bg-card border-border hover:border-primary hover:text-primary"}
            onClick={() => setActiveCategory("All")}
          >
            All Courses
          </Button>
          
          {isLoadingCategories ? (
            Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-10 w-24 rounded-full bg-card" />)
          ) : categories?.map(cat => (
            <Button 
              key={cat.name}
              variant={activeCategory === cat.name ? "default" : "outline"}
              className={activeCategory === cat.name ? "bg-primary text-primary-foreground hover:bg-primary/90 rounded-full shrink-0" : "rounded-full bg-card border-border hover:border-primary hover:text-primary shrink-0"}
              onClick={() => setActiveCategory(cat.name)}
            >
              {cat.name}
            </Button>
          ))}
        </div>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoadingCourses ? (
            Array(6).fill(0).map((_, i) => (
              <Card key={i} className="glass-card overflow-hidden h-full">
                <Skeleton className="h-48 w-full bg-secondary" />
                <CardContent className="p-5 space-y-4">
                  <Skeleton className="h-6 w-3/4 bg-secondary" />
                  <Skeleton className="h-4 w-full bg-secondary" />
                  <Skeleton className="h-4 w-2/3 bg-secondary" />
                  <div className="flex gap-2 pt-4">
                    <Skeleton className="h-8 w-20 bg-secondary" />
                    <Skeleton className="h-8 w-20 bg-secondary" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : filteredCourses?.map((course, index) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <Card className="glass-card overflow-hidden h-full flex flex-col hover:border-primary/50 transition-colors group">
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={course.thumbnailUrl || "/images/course-language.png"} 
                    alt={course.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent opacity-80" />
                  <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
                    <Badge className="bg-background/80 backdrop-blur text-foreground border-border">
                      {course.category}
                    </Badge>
                    {course.isFeatured && (
                      <Badge className="bg-primary text-primary-foreground border-none shadow-lg">
                        Featured
                      </Badge>
                    )}
                  </div>
                  <div className="absolute bottom-3 left-3 flex items-center gap-2">
                    <Badge variant="outline" className="bg-background/50 backdrop-blur border-border text-foreground">
                      <Star className="w-3 h-3 text-primary mr-1 fill-current" /> {course.rating || "4.8"}
                    </Badge>
                  </div>
                </div>
                
                <CardContent className="p-5 flex-1 flex flex-col">
                  <h3 className="font-bold text-xl mb-2 text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                    {course.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                    {course.description}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-y-2 mb-6">
                    <div className="flex items-center text-xs text-muted-foreground">
                      <User className="w-3 h-3 mr-1.5 text-primary" /> {course.teacherName}
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <BookOpen className="w-3 h-3 mr-1.5 text-primary" /> {course.language}
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Clock className="w-3 h-3 mr-1.5 text-primary" /> {course.duration}
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <BarChart className="w-3 h-3 mr-1.5 text-primary" /> {course.level}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
                    <span className="font-bold text-lg text-foreground">
                      {course.price === 0 ? "Free" : `$${course.price}`}
                    </span>
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                      Enroll Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
