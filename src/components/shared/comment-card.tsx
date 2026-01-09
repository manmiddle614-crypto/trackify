
"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { MessageSquare, MessageCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function CommentCard() {
  const { toast } = useToast();
  const [comments, setComments] = useState<string[]>([]);
  const [currentComment, setCurrentComment] = useState("");

  const handleCommentSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!currentComment.trim()) {
        toast({
            title: "Empty Comment",
            description: "Please type something before submitting.",
            variant: "destructive"
        });
        return;
    }

    setComments(prevComments => [...prevComments, currentComment]);
    
    toast({
      title: "Comment Submitted",
      description: "Thank you for your feedback!",
      className: "bg-accent text-accent-foreground border-accent",
    });

    setCurrentComment("");
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-xl">Comments & Feedback</CardTitle>
        <CardDescription>Have a suggestion or comment? Let us know!</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleCommentSubmit} className="space-y-4">
          <Textarea 
            placeholder="Type your comment here..."
            value={currentComment}
            onChange={(e) => setCurrentComment(e.target.value)}
            />
          <Button type="submit">
            <MessageSquare className="mr-2 h-4 w-4" />
            Submit Comment
          </Button>
        </form>

        {comments.length > 0 && (
            <div className="mt-6 space-y-4">
                <h3 className="text-lg font-medium font-headline">Submitted Comments</h3>
                <ul className="space-y-3">
                    {comments.map((comment, index) => (
                        <li key={index} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                            <MessageCircle className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-1" />
                            <p className="text-sm text-foreground">{comment}</p>
                        </li>
                    ))}
                </ul>
            </div>
        )}

      </CardContent>
    </Card>
  );
}
