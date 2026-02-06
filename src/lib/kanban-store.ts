type ReactionType = 'thumbsUp' | 'heart' | 'party'

type Priority = 'lowest' | 'low' | 'medium' | 'high' | 'highest'

type User = {
  id: string
  name: string
  avatarUrl?: string
  color: string
  online: boolean
}

type Board = {
  id: string
  title: string
  listIds: Array<string>
}

type List = {
  id: string
  title: string
  taskIds: Array<string>
}

type Task = {
  id: string
  listId: string
  title: string
  description?: string
  tags: Array<string>
  priority: Priority
  dueDate?: string
  assigneeIds: Array<string>
  reactions: Record<ReactionType, number>
  commentIds: Array<string>
}

type Comment = {
  id: string
  taskId: string
  authorId: string
  text: string
  createdAt: string
  reactions: Record<ReactionType, number>
}

type KanbanStore = {
  boardId: string
  users: Record<string, User>
  boards: Record<string, Board>
  lists: Record<string, List>
  tasks: Record<string, Task>
  comments: Record<string, Comment>
}

type TaskInput = {
  title: string
  description?: string
  tags: Array<string>
  priority: Priority
  dueDate?: string
  assigneeIds?: Array<string>
}

type CommentInput = {
  authorId: string
  text: string
}

type ReactionTargetType = 'task' | 'comment'

type StoreListener = () => void

const STORAGE_KEY = 'kanban-store-v1'

const createId = (prefix: string) => {
  const randomId =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2)

  return `${prefix}_${randomId}`
}

const createReactionCounts = () => ({
  thumbsUp: 0,
  heart: 0,
  party: 0,
})

const seedStore = (): KanbanStore => {
  const userAId = createId('user')
  const userBId = createId('user')
  const userCId = createId('user')

  const listTodoId = createId('list')
  const listDoingId = createId('list')
  const listDoneId = createId('list')

  const task1Id = createId('task')
  const task2Id = createId('task')
  const task3Id = createId('task')
  const task4Id = createId('task')

  const boardId = createId('board')

  const comment1Id = createId('comment')

  return {
    boardId,
    users: {
      [userAId]: {
        id: userAId,
        name: 'Avery Cole',
        avatarUrl: 'https://i.pravatar.cc/80?img=32',
        color: '#36b37e',
        online: true,
      },
      [userBId]: {
        id: userBId,
        name: 'Jules Park',
        avatarUrl: 'https://i.pravatar.cc/80?img=12',
        color: '#00b8d9',
        online: true,
      },
      [userCId]: {
        id: userCId,
        name: 'Noah Diaz',
        avatarUrl: 'https://i.pravatar.cc/80?img=5',
        color: '#ff5630',
        online: false,
      },
    },
    boards: {
      [boardId]: {
        id: boardId,
        title: 'Product Launch Board',
        listIds: [listTodoId, listDoingId, listDoneId],
      },
    },
    lists: {
      [listTodoId]: {
        id: listTodoId,
        title: 'Planned',
        taskIds: [task1Id, task2Id],
      },
      [listDoingId]: {
        id: listDoingId,
        title: 'In Progress',
        taskIds: [task3Id],
      },
      [listDoneId]: {
        id: listDoneId,
        title: 'Done',
        taskIds: [task4Id],
      },
    },
    tasks: {
      [task1Id]: {
        id: task1Id,
        listId: listTodoId,
        title: 'Draft onboarding checklist',
        description: 'Outline first-run experience for new users.',
        tags: ['Onboarding', 'Content'],
        priority: 'high',
        dueDate: '',
        assigneeIds: [userAId],
        reactions: createReactionCounts(),
        commentIds: [comment1Id],
      },
      [task2Id]: {
        id: task2Id,
        listId: listTodoId,
        title: 'Define launch metrics',
        description: 'Track activation, retention, and drop-off.',
        tags: ['Analytics'],
        priority: 'medium',
        dueDate: '',
        assigneeIds: [userBId],
        reactions: createReactionCounts(),
        commentIds: [],
      },
      [task3Id]: {
        id: task3Id,
        listId: listDoingId,
        title: 'Finalize beta invite list',
        description: 'Segment by persona and vertical.',
        tags: ['Growth'],
        priority: 'high',
        dueDate: '',
        assigneeIds: [userAId, userCId],
        reactions: createReactionCounts(),
        commentIds: [],
      },
      [task4Id]: {
        id: task4Id,
        listId: listDoneId,
        title: 'Ship landing page refresh',
        description: 'Polish visuals and update CTA copy.',
        tags: ['Design'],
        priority: 'low',
        dueDate: '',
        assigneeIds: [userCId],
        reactions: createReactionCounts(),
        commentIds: [],
      },
    },
    comments: {
      [comment1Id]: {
        id: comment1Id,
        taskId: task1Id,
        authorId: userBId,
        text: 'Add a checklist item for first-session tips.',
        createdAt: new Date().toISOString(),
        reactions: createReactionCounts(),
      },
    },
  }
}

let store: KanbanStore = seedStore()
const listeners = new Set<StoreListener>()

const notify = () => {
  listeners.forEach((listener) => listener())
}

const cloneStore = (value: KanbanStore) => {
  if (typeof structuredClone === 'function') {
    return structuredClone(value)
  }

  return JSON.parse(JSON.stringify(value)) as KanbanStore
}

const updateStore = (mutator: (draft: KanbanStore) => void) => {
  const next = cloneStore(store)
  mutator(next)
  store = next
  saveToLocalStorage()
  notify()
}

const saveToLocalStorage = () => {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch {
    return
  }
}

const loadFromLocalStorage = () => {
  if (typeof window === 'undefined') {
    return store
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return store
    }

    const parsed = JSON.parse(raw) as KanbanStore
    if (!parsed.boardId) {
      return store
    }

    store = parsed
    notify()
    return store
  } catch {
    return store
  }
}

const subscribe = (listener: StoreListener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getSnapshot = () => store

const createList = (title: string) => {
  const listId = createId('list')

  updateStore((draft) => {
    const board = draft.boards[draft.boardId]
    draft.lists[listId] = {
      id: listId,
      title,
      taskIds: [],
    }
    board.listIds = [...board.listIds, listId]
  })

  return listId
}

const renameList = (listId: string, title: string) => {
  updateStore((draft) => {
    draft.lists[listId].title = title
  })
}

const createTask = (listId: string, taskInput: TaskInput) => {
  const taskId = createId('task')

  updateStore((draft) => {
    const list = draft.lists[listId]

    draft.tasks[taskId] = {
      id: taskId,
      listId,
      title: taskInput.title,
      description: taskInput.description,
      tags: taskInput.tags,
      priority: taskInput.priority,
      dueDate: taskInput.dueDate,
      assigneeIds: taskInput.assigneeIds ?? [],
      reactions: createReactionCounts(),
      commentIds: [],
    }

    list.taskIds = [...list.taskIds, taskId]
  })

  return taskId
}

const updateTask = (taskId: string, patch: Partial<TaskInput>) => {
  updateStore((draft) => {
    const task = draft.tasks[taskId]
    draft.tasks[taskId] = {
      ...task,
      ...patch,
    }
  })
}

const moveTask = (
  taskId: string,
  fromListId: string,
  toListId: string,
  position: number,
) => {
  updateStore((draft) => {
    const fromList = draft.lists[fromListId]
    const toList = draft.lists[toListId]

    const fromIds = [...fromList.taskIds]
    const toIds = fromListId === toListId ? fromIds : [...toList.taskIds]
    const movingIndex = fromIds.indexOf(taskId)

    if (movingIndex === -1) {
      return
    }

    fromIds.splice(movingIndex, 1)

    const clampedPosition = Math.max(0, Math.min(position, toIds.length))
    toIds.splice(clampedPosition, 0, taskId)

    fromList.taskIds = fromIds
    toList.taskIds = toIds
    draft.tasks[taskId].listId = toListId
  })
}

const addComment = (taskId: string, commentInput: CommentInput) => {
  const commentId = createId('comment')

  updateStore((draft) => {
    const task = draft.tasks[taskId]

    draft.comments[commentId] = {
      id: commentId,
      taskId,
      authorId: commentInput.authorId,
      text: commentInput.text,
      createdAt: new Date().toISOString(),
      reactions: createReactionCounts(),
    }

    task.commentIds = [...task.commentIds, commentId]
  })

  return commentId
}

const toggleReaction = (
  targetType: ReactionTargetType,
  targetId: string,
  reactionType: ReactionType,
) => {
  updateStore((draft) => {
    if (targetType === 'task') {
      const task = draft.tasks[targetId]
      task.reactions[reactionType] = task.reactions[reactionType] + 1
      return
    }

    const comment = draft.comments[targetId]
    comment.reactions[reactionType] = comment.reactions[reactionType] + 1
  })
}

const setUserPresence = (userId: string, online: boolean) => {
  updateStore((draft) => {
    draft.users[userId].online = online
  })
}

export type {
  Board,
  Comment,
  CommentInput,
  KanbanStore,
  List,
  Priority,
  ReactionTargetType,
  ReactionType,
  Task,
  TaskInput,
  User,
}

export {
  addComment,
  createList,
  createTask,
  getSnapshot,
  loadFromLocalStorage,
  moveTask,
  renameList,
  saveToLocalStorage,
  setUserPresence,
  subscribe,
  toggleReaction,
  updateTask,
}
