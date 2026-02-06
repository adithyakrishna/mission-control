import * as React from 'react'
import { DndContext, closestCenter, useDroppable } from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { createFileRoute } from '@tanstack/react-router'
import type { DragEndEvent } from '@dnd-kit/core'

import type {
  Comment,
  List,
  Priority,
  ReactionType,
  Task,
  TaskInput,
  User,
} from '@/lib/kanban-store'
import {
  addComment,
  createList,
  createTask,
  getSnapshot,
  loadFromLocalStorage,
  moveTask,
  renameList,
  subscribe,
  toggleReaction,
  updateTask,
} from '@/lib/kanban-store'

import { AppSidebar } from '@/components/app-sidebar'
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/')({ component: HomeRoute })

function HomeRoute() {
  const store = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const [activeTaskId, setActiveTaskId] = React.useState<string | null>(null)
  const [activeListId, setActiveListId] = React.useState<string | null>(null)
  const [taskFormState, setTaskFormState] = React.useState<TaskFormState>(() =>
    createEmptyTaskFormState(),
  )
  const [selectedTag, setSelectedTag] = React.useState('')
  const [tagInput, setTagInput] = React.useState('')

  React.useEffect(() => {
    loadFromLocalStorage()
  }, [])

  React.useEffect(() => {
    if (!activeListId) {
      return
    }

    setTaskFormState(createEmptyTaskFormState())
    setSelectedTag('')
    setTagInput('')
  }, [activeListId])

  const board = store.boards[store.boardId]
  const lists = board.listIds
    .map((listId) => store.lists[listId])
    .filter(Boolean)
  const users = Object.values(store.users)
  const onlineUsers = users.filter((user) => user.online)
  const activeTask = activeTaskId ? store.tasks[activeTaskId] : null

  const callbacks = React.useMemo(
    () => ({
      onTaskCreate: (_taskId: string) => {},
      onTaskMove: (_taskId: string) => {},
      onCommentAdd: (_commentId: string) => {},
      onToggleReaction: (_targetId: string) => {},
      onUserSwitch: (_userId: string) => {},
    }),
    [],
  )

  const handleCreateList = () => {
    createList('New list')
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) {
      return
    }

    const activeData = active.data.current
    const overData = over.data.current

    if (!activeData || activeData.type !== 'task') {
      return
    }

    const taskId = active.id as string
    const fromListId = activeData.listId as string

    if (overData?.type === 'task') {
      const toListId = overData.listId as string
      const toList = store.lists[toListId]

      const position = toList.taskIds.indexOf(overData.taskId as string)
      if (position === -1) {
        return
      }

      moveTask(taskId, fromListId, toListId, position)
      callbacks.onTaskMove(taskId)
      return
    }

    if (overData?.type === 'list') {
      const toListId = overData.listId as string
      const toList = store.lists[toListId]

      moveTask(taskId, fromListId, toListId, toList.taskIds.length)
      callbacks.onTaskMove(taskId)
    }
  }

  const handleTaskCreate = () => {
    if (!activeListId) {
      return
    }

    if (!taskFormState.title.trim()) {
      setTaskFormState((prev) => ({
        ...prev,
        showError: true,
      }))
      return
    }

    const taskId = createTask(activeListId, {
      title: taskFormState.title.trim(),
      description: taskFormState.description.trim() || undefined,
      tags: taskFormState.tags,
      priority: taskFormState.priority,
      dueDate: taskFormState.dueDate || undefined,
      assigneeIds: taskFormState.assigneeIds,
    })

    callbacks.onTaskCreate(taskId)
    setActiveListId(null)
  }

  const handleAddTag = (value: string) => {
    if (!value.trim()) {
      return
    }

    setTaskFormState((prev) => {
      if (prev.tags.includes(value)) {
        return prev
      }
      return {
        ...prev,
        tags: [...prev.tags, value],
      }
    })
  }

  const handleRemoveTag = (value: string) => {
    setTaskFormState((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== value),
    }))
  }

  const handleCommentAdd = (taskId: string, comment: string) => {
    if (!comment.trim()) {
      return
    }

    const fallbackUser = users[0]

    const commentId = addComment(taskId, {
      authorId: fallbackUser.id,
      text: comment.trim(),
    })

    callbacks.onCommentAdd(commentId)
  }

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <header className="bg-background flex h-14 items-center gap-3 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="h-5" />
          <div className="flex flex-1 items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-muted-foreground text-xs">Board</p>
              <p
                className="truncate text-sm font-semibold"
                data-board-id={board.id}
              >
                {board.title}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button size="sm" onClick={handleCreateList}>
                Add List
              </Button>
              <AvatarGroup>
                {onlineUsers.map((user) => (
                  <Avatar key={user.id} size="sm">
                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                    <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                    {user.online ? (
                      <AvatarBadge style={{ backgroundColor: user.color }} />
                    ) : null}
                  </Avatar>
                ))}
              </AvatarGroup>
            </div>
          </div>
        </header>
        <div className="flex flex-1 flex-col overflow-hidden">
          <ScrollArea className="h-full">
            <div
              className="flex min-h-full w-max gap-4 p-6"
              data-board-id={board.id}
            >
              <DndContext
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                {lists.map((list) => (
                  <KanbanListColumn
                    key={list.id}
                    list={list}
                    tasks={list.taskIds
                      .map((taskId) => store.tasks[taskId])
                      .filter(Boolean)}
                    users={users}
                    onAddTask={() => setActiveListId(list.id)}
                    onTitleChange={(title) => renameList(list.id, title)}
                    onTaskClick={(taskId) => setActiveTaskId(taskId)}
                    onToggleReaction={(taskId, reaction) => {
                      toggleReaction('task', taskId, reaction)
                      callbacks.onToggleReaction(taskId)
                    }}
                  />
                ))}
              </DndContext>
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>
        <Sheet
          open={Boolean(activeTask)}
          onOpenChange={(open) => {
            if (!open) {
              setActiveTaskId(null)
            }
          }}
        >
          <SheetContent className="sm:max-w-xl">
            {activeTask ? (
              <TaskDetailSheet
                task={activeTask}
                users={users}
                comments={activeTask.commentIds
                  .map((commentId) => store.comments[commentId])
                  .filter(Boolean)}
                onCommentAdd={handleCommentAdd}
                onToggleReaction={(targetId, reaction) => {
                  toggleReaction('comment', targetId, reaction)
                  callbacks.onToggleReaction(targetId)
                }}
                onUpdateTask={(patch) => updateTask(activeTask.id, patch)}
              />
            ) : null}
          </SheetContent>
        </Sheet>
        <Sheet
          open={Boolean(activeListId)}
          onOpenChange={(open) => {
            if (!open) {
              setActiveListId(null)
            }
          }}
        >
          <SheetContent className="sm:max-w-lg">
            <SheetHeader>
              <SheetTitle>Create task</SheetTitle>
              <SheetDescription>
                Add a task to{' '}
                {activeListId ? store.lists[activeListId].title : ''}.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-6 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="task-title">Title</Label>
                <Input
                  id="task-title"
                  placeholder="Task title"
                  value={taskFormState.title}
                  onChange={(event) =>
                    setTaskFormState((prev) => ({
                      ...prev,
                      title: event.target.value,
                      showError: false,
                    }))
                  }
                />
                {taskFormState.showError ? (
                  <Badge variant="destructive">Title is required</Badge>
                ) : null}
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="task-description">Description</Label>
                <Textarea
                  id="task-description"
                  placeholder="Optional details"
                  value={taskFormState.description}
                  onChange={(event) =>
                    setTaskFormState((prev) => ({
                      ...prev,
                      description: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Tags</Label>
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add tag"
                      value={tagInput}
                      onChange={(event) => setTagInput(event.target.value)}
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        handleAddTag(tagInput)
                        setTagInput('')
                      }}
                    >
                      Add
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Select
                      value={selectedTag}
                      onValueChange={(value) => setSelectedTag(value)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Pick a tag" />
                      </SelectTrigger>
                      <SelectContent>
                        {PRESET_TAGS.map((tag) => (
                          <SelectItem key={tag} value={tag}>
                            {tag}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        handleAddTag(selectedTag)
                        setSelectedTag('')
                      }}
                    >
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {taskFormState.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="ml-1 h-4 w-4"
                          onClick={() => handleRemoveTag(tag)}
                        >
                          x
                        </Button>
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Priority</Label>
                <RadioGroup
                  value={taskFormState.priority}
                  onValueChange={(value) =>
                    setTaskFormState((prev) => ({
                      ...prev,
                      priority: value as Priority,
                    }))
                  }
                  className="grid grid-cols-2 gap-2"
                >
                  {PRIORITY_OPTIONS.map((priority) => (
                    <Label
                      key={priority.value}
                      className="border-input flex items-center gap-2 rounded-md border px-3 py-2"
                    >
                      <RadioGroupItem value={priority.value} />
                      {priority.label}
                    </Label>
                  ))}
                </RadioGroup>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="task-due-date">Due date</Label>
                <Input
                  id="task-due-date"
                  type="datetime-local"
                  value={taskFormState.dueDate}
                  onChange={(event) =>
                    setTaskFormState((prev) => ({
                      ...prev,
                      dueDate: event.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <SheetFooter className="mt-6 flex gap-2">
              <Button variant="secondary" onClick={() => setActiveListId(null)}>
                Cancel
              </Button>
              <Button onClick={handleTaskCreate}>Create</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </SidebarInset>
    </SidebarProvider>
  )
}

type TaskFormState = {
  title: string
  description: string
  tags: Array<string>
  priority: Priority
  dueDate: string
  assigneeIds: Array<string>
  showError: boolean
}

const PRESET_TAGS = ['Design', 'Growth', 'Research', 'Ops', 'Marketing', 'Bug']

const PRIORITY_OPTIONS: Array<{ value: Priority; label: string }> = [
  { value: 'lowest', label: 'Lowest' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'highest', label: 'Highest' },
]

const createEmptyTaskFormState = (): TaskFormState => ({
  title: '',
  description: '',
  tags: [],
  priority: 'medium',
  dueDate: '',
  assigneeIds: [],
  showError: false,
})

const getInitials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

const getReactionTotal = (reactions: Record<ReactionType, number>) =>
  Object.values(reactions).reduce((sum, value) => sum + value, 0)

function KanbanListColumn({
  list,
  tasks,
  users,
  onAddTask,
  onTitleChange,
  onTaskClick,
  onToggleReaction,
}: {
  list: List
  tasks: Array<Task>
  users: Array<User>
  onAddTask: () => void
  onTitleChange: (title: string) => void
  onTaskClick: (taskId: string) => void
  onToggleReaction: (taskId: string, reaction: ReactionType) => void
}) {
  const { setNodeRef } = useDroppable({
    id: list.id,
    data: { type: 'list', listId: list.id },
  })
  const [title, setTitle] = React.useState(list.title)

  React.useEffect(() => {
    setTitle(list.title)
  }, [list.title])

  const handleTitleCommit = () => {
    if (!title.trim()) {
      setTitle(list.title)
      return
    }
    onTitleChange(title.trim())
  }

  return (
    <div
      ref={setNodeRef}
      className="bg-muted/30 flex w-80 shrink-0 flex-col gap-3 rounded-xl border p-4"
      data-list-id={list.id}
    >
      <div className="flex items-center gap-2">
        <Input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          onBlur={handleTitleCommit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.currentTarget.blur()
            }
          }}
          className="h-8 text-sm"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              ...
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Rename</DropdownMenuItem>
            <DropdownMenuItem>Archive list</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="flex flex-col gap-3">
        <SortableContext
          items={tasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              users={users}
              onClick={() => onTaskClick(task.id)}
              onToggleReaction={(reaction) =>
                onToggleReaction(task.id, reaction)
              }
            />
          ))}
        </SortableContext>
      </div>
      <Button variant="secondary" size="sm" onClick={onAddTask}>
        Add Task
      </Button>
    </div>
  )
}

function SortableTaskCard({
  task,
  users,
  onClick,
  onToggleReaction,
}: {
  task: Task
  users: Array<User>
  onClick: () => void
  onToggleReaction: (reaction: ReactionType) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { type: 'task', taskId: task.id, listId: task.listId },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const assignees = task.assigneeIds
    .map((assigneeId) => users.find((user) => user.id === assigneeId))
    .filter(Boolean) as Array<User>

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn('cursor-pointer', isDragging && 'opacity-60')}
      data-task-id={task.id}
      onClick={onClick}
      {...attributes}
      {...listeners}
    >
      <Card className="gap-3 px-0 py-3">
        <CardHeader className="gap-2 px-4">
          <CardTitle className="text-sm">{task.title}</CardTitle>
          {task.description ? (
            <CardDescription>{task.description}</CardDescription>
          ) : null}
        </CardHeader>
        <CardContent className="flex flex-col gap-3 px-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={(event) => {
                  event.stopPropagation()
                  onToggleReaction('thumbsUp')
                }}
              >
                👍
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(event) => {
                  event.stopPropagation()
                  onToggleReaction('heart')
                }}
              >
                ❤️
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(event) => {
                  event.stopPropagation()
                  onToggleReaction('party')
                }}
              >
                🎉
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                {task.commentIds.length} comments
              </Badge>
              <Badge variant="outline">
                {getReactionTotal(task.reactions)} reactions
              </Badge>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-1">
              {task.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
            <AvatarGroup>
              {assignees.map((assignee) => (
                <Avatar key={assignee.id} size="sm">
                  <AvatarImage src={assignee.avatarUrl} alt={assignee.name} />
                  <AvatarFallback>{getInitials(assignee.name)}</AvatarFallback>
                </Avatar>
              ))}
            </AvatarGroup>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function TaskDetailSheet({
  task,
  users,
  comments,
  onCommentAdd,
  onToggleReaction,
  onUpdateTask,
}: {
  task: Task
  users: Array<User>
  comments: Array<Comment>
  onCommentAdd: (taskId: string, comment: string) => void
  onToggleReaction: (commentId: string, reaction: ReactionType) => void
  onUpdateTask: (patch: Partial<TaskInput>) => void
}) {
  const [commentDraft, setCommentDraft] = React.useState('')

  const assignees = task.assigneeIds
    .map((assigneeId) => users.find((user) => user.id === assigneeId))
    .filter(Boolean) as Array<User>

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>{task.title}</SheetTitle>
        <SheetDescription>Task details and collaboration</SheetDescription>
      </SheetHeader>
      <div className="mt-6 flex flex-1 flex-col gap-6 overflow-auto">
        <Card className="px-0 py-0">
          <CardHeader className="px-5">
            <CardTitle className="text-sm">Overview</CardTitle>
            <CardDescription>Key fields for this task.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 px-5 pb-5">
            <div className="flex flex-col gap-2">
              <Label>Description</Label>
              <Textarea
                value={task.description ?? ''}
                placeholder="Add a description"
                onChange={(event) =>
                  onUpdateTask({ description: event.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Tags</Label>
              <div className="flex flex-wrap gap-2">
                {task.tags.length ? (
                  task.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))
                ) : (
                  <Badge variant="outline">No tags</Badge>
                )}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label>Priority</Label>
                <Badge variant="outline">{task.priority}</Badge>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Due date</Label>
                <Badge variant="outline">
                  {task.dueDate ? task.dueDate : 'Not set'}
                </Badge>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Assignees</Label>
              <AvatarGroup>
                {assignees.map((assignee) => (
                  <Avatar key={assignee.id} size="sm">
                    <AvatarImage src={assignee.avatarUrl} alt={assignee.name} />
                    <AvatarFallback>
                      {getInitials(assignee.name)}
                    </AvatarFallback>
                  </Avatar>
                ))}
              </AvatarGroup>
            </div>
          </CardContent>
        </Card>
        <Card className="px-0 py-0">
          <CardHeader className="px-5">
            <CardTitle className="text-sm">Comments</CardTitle>
            <CardDescription>Conversation and reactions.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 px-5 pb-5">
            <div className="flex flex-col gap-2">
              <Label>Add a comment</Label>
              <Textarea
                placeholder="Add a comment..."
                value={commentDraft}
                onChange={(event) => setCommentDraft(event.target.value)}
              />
              <Button
                size="sm"
                onClick={() => {
                  onCommentAdd(task.id, commentDraft)
                  setCommentDraft('')
                }}
              >
                Post comment
              </Button>
            </div>
            <div className="flex flex-col gap-4">
              {comments.length ? (
                comments.map((comment) => {
                  const author = users.find(
                    (user) => user.id === comment.authorId,
                  )

                  return (
                    <Card
                      key={comment.id}
                      className="bg-muted/30 gap-2 px-0 py-3"
                      data-comment-id={comment.id}
                    >
                      <CardContent className="flex flex-col gap-3 px-4">
                        <div className="flex items-center gap-3">
                          <Avatar size="sm">
                            <AvatarImage
                              src={author?.avatarUrl}
                              alt={author?.name ?? 'User'}
                            />
                            <AvatarFallback>
                              {getInitials(author?.name ?? 'User')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <p className="text-sm font-medium">
                              {author?.name ?? 'Unknown'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(comment.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm">{comment.text}</p>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              onToggleReaction(comment.id, 'thumbsUp')
                            }
                          >
                            👍
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              onToggleReaction(comment.id, 'heart')
                            }
                          >
                            ❤️
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              onToggleReaction(comment.id, 'party')
                            }
                          >
                            🎉
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })
              ) : (
                <Badge variant="outline">No comments yet</Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
