"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Calendar, Save, Users } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Class {
  _id: string
  name: string
  subject: string
  gradeLevel: number
}

interface Student {
  _id: string
  firstName: string
  lastName: string
  studentId: string
  attendance?: {
    status: string
    notes?: string
  } | null
}

interface AttendanceTrackerProps {
  classes: Class[]
}

export function AttendanceTracker({ classes }: AttendanceTrackerProps) {
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0])
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    if (selectedClass) {
      fetchStudents()
    }
  }, [selectedClass, selectedDate])

  const fetchStudents = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/teacher/attendance?classId=${selectedClass}&date=${selectedDate}`)
      if (response.ok) {
        const data = await response.json()
        setStudents(data.students)
      }
    } catch (error) {
      console.error("[v0] Fetch students error:", error)
      toast({
        title: "Error",
        description: "Failed to load students",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const updateAttendance = (studentId: string, status: string, notes?: string) => {
    setStudents((prev) =>
      prev.map((student) =>
        student._id === studentId
          ? {
              ...student,
              attendance: { status, notes: notes || "" },
            }
          : student,
      ),
    )
  }

  const saveAttendance = async () => {
    if (!selectedClass) return

    setSaving(true)
    try {
      const attendanceData = students
        .filter((student) => student.attendance)
        .map((student) => ({
          studentId: student._id,
          status: student.attendance!.status,
          notes: student.attendance!.notes || "",
        }))

      const response = await fetch("/api/teacher/attendance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          classId: selectedClass,
          date: selectedDate,
          attendanceData,
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Attendance saved successfully",
        })
      } else {
        throw new Error("Failed to save attendance")
      }
    } catch (error) {
      console.error("[v0] Save attendance error:", error)
      toast({
        title: "Error",
        description: "Failed to save attendance",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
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

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Attendance Tracker
        </CardTitle>
        <CardDescription>Mark attendance for your classes</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger>
                <SelectValue placeholder="Select a class" />
              </SelectTrigger>
              <SelectContent>
                {classes.map((classItem) => (
                  <SelectItem key={classItem._id} value={classItem._id}>
                    {classItem.name} - {classItem.subject}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1">
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-background/50"
            />
          </div>
          <Button onClick={saveAttendance} disabled={saving || !selectedClass} className="gap-2">
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>

        {/* Students List */}
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading students...</p>
          </div>
        ) : selectedClass && students.length > 0 ? (
          <div className="space-y-4">
            {students.map((student) => (
              <div
                key={student._id}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-lg border border-border/50 bg-background/30"
              >
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium">
                    {student.firstName} {student.lastName}
                  </h3>
                  <p className="text-sm text-muted-foreground">ID: {student.studentId}</p>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="flex gap-2">
                    {["present", "absent", "late", "excused"].map((status) => (
                      <Button
                        key={status}
                        variant={student.attendance?.status === status ? "default" : "outline"}
                        size="sm"
                        onClick={() => updateAttendance(student._id, status)}
                        className={
                          student.attendance?.status === status ? getStatusColor(status) : "hover:bg-background/80"
                        }
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </Button>
                    ))}
                  </div>

                  {student.attendance && (
                    <Badge variant="outline" className={getStatusColor(student.attendance.status)}>
                      {student.attendance.status}
                    </Badge>
                  )}
                </div>

                {student.attendance && (
                  <div className="w-full sm:w-48">
                    <Textarea
                      placeholder="Notes (optional)"
                      value={student.attendance.notes || ""}
                      onChange={(e) => updateAttendance(student._id, student.attendance!.status, e.target.value)}
                      className="min-h-[60px] bg-background/50"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : selectedClass ? (
          <div className="text-center py-8">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No students found for this class</p>
          </div>
        ) : (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Select a class to start marking attendance</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
