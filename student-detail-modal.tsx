"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Calendar,
  TrendingUp,
  Award,
  User,
  GraduationCap,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
} from "lucide-react"

interface StudentDetailModalProps {
  studentId: string
  onClose: () => void
}

interface StudentDetails {
  student: {
    _id: string
    firstName: string
    lastName: string
    studentId: string
    gradeLevel: number
    class?: {
      name: string
      subject: string
    }
  }
  attendanceHistory: Array<{
    _id: string
    date: string
    status: string
    notes?: string
  }>
  gradesHistory: Array<{
    _id: string
    assignmentName: string
    gradeValue: number
    maxPoints: number
    gradeType: string
    dateGraded: string
  }>
  stats: {
    attendanceRate: number
    totalAttendanceDays: number
    presentDays: number
    averageGrade: number
    totalAssignments: number
    gradedAssignments: number
  }
}

export function StudentDetailModal({ studentId, onClose }: StudentDetailModalProps) {
  const [details, setDetails] = useState<StudentDetails | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStudentDetails()
  }, [studentId])

  const fetchStudentDetails = async () => {
    try {
      const response = await fetch(`/api/parent/student/${studentId}`)
      if (response.ok) {
        const data = await response.json()
        setDetails(data)
      }
    } catch (error) {
      console.error("[v0] Student details fetch error:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "present":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "absent":
        return <XCircle className="h-4 w-4 text-red-500" />
      case "late":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "excused":
        return <AlertCircle className="h-4 w-4 text-blue-500" />
      default:
        return null
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "present":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "absent":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      case "late":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "excused":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      default:
        return "bg-muted/50 text-muted-foreground border-border/50"
    }
  }

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return "text-green-500"
    if (percentage >= 80) return "text-blue-500"
    if (percentage >= 70) return "text-yellow-500"
    return "text-red-500"
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-card/95 backdrop-blur-sm">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : details ? (
          <>
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-full">
                  <User className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <DialogTitle className="text-xl">
                    {details.student.firstName} {details.student.lastName}
                  </DialogTitle>
                  <DialogDescription>
                    Grade {details.student.gradeLevel} • Student ID: {details.student.studentId}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-6">
              {/* Class Info */}
              {details.student.class && (
                <Card className="border-border/50 bg-background/50">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <GraduationCap className="h-5 w-5 text-primary" />
                      <div>
                        <h3 className="font-semibold">{details.student.class.name}</h3>
                        <p className="text-sm text-muted-foreground">{details.student.class.subject}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Stats Overview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="border-border/50 bg-background/50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Attendance</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{details.stats.attendanceRate}%</div>
                    <p className="text-xs text-muted-foreground">
                      {details.stats.presentDays}/{details.stats.totalAttendanceDays} days
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-border/50 bg-background/50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg Grade</CardTitle>
                    <Award className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{details.stats.averageGrade}%</div>
                    <p className="text-xs text-muted-foreground">{details.stats.gradedAssignments} assignments</p>
                  </CardContent>
                </Card>

                <Card className="border-border/50 bg-background/50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Assignments</CardTitle>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{details.stats.totalAssignments}</div>
                    <p className="text-xs text-muted-foreground">All time</p>
                  </CardContent>
                </Card>

                <Card className="border-border/50 bg-background/50">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Progress</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Progress value={details.stats.averageGrade} className="h-2" />
                      <p className="text-xs text-muted-foreground">Academic performance</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Detailed Tabs */}
              <Tabs defaultValue="attendance" className="space-y-4">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="attendance">Attendance History</TabsTrigger>
                  <TabsTrigger value="grades">Grades History</TabsTrigger>
                </TabsList>

                <TabsContent value="attendance" className="space-y-4">
                  <Card className="border-border/50 bg-background/50">
                    <CardHeader>
                      <CardTitle>Attendance Records (Last 30 Days)</CardTitle>
                      <CardDescription>Daily attendance status and notes</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 max-h-60 overflow-y-auto">
                        {details.attendanceHistory.map((record) => (
                          <div
                            key={record._id}
                            className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-card/50"
                          >
                            <div className="flex items-center gap-3">
                              {getStatusIcon(record.status)}
                              <div>
                                <p className="font-medium">
                                  {new Date(record.date).toLocaleDateString("en-US", {
                                    weekday: "long",
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  })}
                                </p>
                                {record.notes && <p className="text-sm text-muted-foreground">{record.notes}</p>}
                              </div>
                            </div>
                            <Badge variant="outline" className={getStatusColor(record.status)}>
                              {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                            </Badge>
                          </div>
                        ))}
                        {details.attendanceHistory.length === 0 && (
                          <p className="text-center text-muted-foreground py-4">No attendance records found</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="grades" className="space-y-4">
                  <Card className="border-border/50 bg-background/50">
                    <CardHeader>
                      <CardTitle>Grade History</CardTitle>
                      <CardDescription>All assignments and their scores</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 max-h-60 overflow-y-auto">
                        {details.gradesHistory.map((grade) => {
                          const percentage = Math.round((grade.gradeValue / grade.maxPoints) * 100)
                          return (
                            <div
                              key={grade._id}
                              className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-card/50"
                            >
                              <div className="flex-1">
                                <h4 className="font-medium">{grade.assignmentName}</h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant="outline" className="text-xs">
                                    {grade.gradeType.charAt(0).toUpperCase() + grade.gradeType.slice(1)}
                                  </Badge>
                                  <span className="text-xs text-muted-foreground">
                                    {new Date(grade.dateGraded).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className={`text-lg font-bold ${getGradeColor(percentage)}`}>
                                  {grade.gradeValue}/{grade.maxPoints}
                                </p>
                                <p className={`text-sm ${getGradeColor(percentage)}`}>{percentage}%</p>
                              </div>
                            </div>
                          )
                        })}
                        {details.gradesHistory.length === 0 && (
                          <p className="text-center text-muted-foreground py-4">No grades found</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </>
        ) : (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Failed to load student details</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
