"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { Loader2, Rocket, Send, Calendar, Clock, Bell, CheckCircle2 } from "lucide-react"
import { useSession } from "@/components/admin/session-provider"

export default function LaunchSettingsPage() {
  const { admin } = useSession()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [sendingBroadcast, setSendingBroadcast] = useState(false)

  const [launchDate, setLaunchDate] = useState("")
  const [broadcastMessage, setBroadcastMessage] = useState("")
  const [isLaunched, setIsLaunched] = useState(false)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/launch/settings")
      const data = await res.json()
      if (data.launchDate) {
        setLaunchDate(data.launchDate)
      }
      if (data.broadcastMessage) {
        setBroadcastMessage(data.broadcastMessage)
      }
      setIsLaunched(data.isLaunched || false)
    } catch (error) {
      console.error("Error fetching settings:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveSettings = async () => {
    setSaving(true)
    try {
      const res = await fetch("/api/launch/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ launchDate, broadcastMessage })
      })

      if (!res.ok) throw new Error("Failed to save settings")

      toast({
        title: "Settings saved",
        description: "Launch settings have been updated successfully."
      })

      await fetchSettings()
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save launch settings."
      })
    } finally {
      setSaving(false)
    }
  }

  const handleSendBroadcast = async () => {
    if (!broadcastMessage.trim()) {
      toast({
        variant: "destructive",
        title: "Message required",
        description: "Please enter a broadcast message."
      })
      return
    }

    setSendingBroadcast(true)
    try {
      const res = await fetch("/api/launch/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: broadcastMessage })
      })

      if (!res.ok) throw new Error("Failed to send broadcast")

      const data = await res.json()
      toast({
        title: "Broadcast sent",
        description: `Message sent to ${data.sentCount || 0} users.`
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send broadcast message."
      })
    } finally {
      setSendingBroadcast(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold mb-2">Launch Settings</h1>
        <p className="text-muted-foreground">
          Configure the platform launch date and send broadcast notifications to users.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Launch Date Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Rocket className="h-5 w-5 text-primary" />
              Launch Configuration
            </CardTitle>
            <CardDescription>
              Set the official launch date for Whispr Chronicles
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="launchDate">Launch Date & Time</Label>
              <Input
                id="launchDate"
                type="datetime-local"
                value={launchDate}
                onChange={(e) => setLaunchDate(e.target.value)}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                This will control the countdown banner on public pages
              </p>
            </div>

            {isLaunched && (
              <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                <span className="text-sm font-medium text-green-700 dark:text-green-300">
                  Platform is now live!
                </span>
              </div>
            )}

            <Button
              onClick={handleSaveSettings}
              disabled={saving}
              className="w-full"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Calendar className="h-4 w-4 mr-2" />
                  Save Launch Settings
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Broadcast Message */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              Broadcast Message
            </CardTitle>
            <CardDescription>
              Send a notification to all registered users about the launch
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="broadcastMessage">Message Content</Label>
              <Textarea
                id="broadcastMessage"
                placeholder="We're excited to announce that Whispr Chronicles is now live! Join us to create and share your stories, poems, and blogs..."
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                rows={6}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                This message will be sent to all registered users via email and in-app notifications
              </p>
            </div>

            <Button
              onClick={handleSendBroadcast}
              disabled={sendingBroadcast || !broadcastMessage.trim()}
              className="w-full"
            >
              {sendingBroadcast ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Send Broadcast
                </>
              )}
            </Button>

            <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <p className="text-xs text-blue-700 dark:text-blue-300">
                Broadcasts are sent immediately and cannot be undone
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Launch Status Card */}
      <Card>
        <CardHeader>
          <CardTitle>Launch Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Launch Date</p>
              <p className="font-semibold">
                {launchDate ? new Date(launchDate).toLocaleDateString() : "Not set"}
              </p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Status</p>
              <p className={`font-semibold ${isLaunched ? "text-green-600" : "text-orange-600"}`}>
                {isLaunched ? "🎉 Live" : "⏳ Pending"}
              </p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Broadcasts Sent</p>
              <p className="font-semibold">0</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
