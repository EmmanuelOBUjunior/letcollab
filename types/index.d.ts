/* eslint-disable no-unused-vars */
declare type SearchParamProps = {
    params: Promise<{ [key: string]: string }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  };
  
  declare type AccessType = ["room:write"] | ["room:read", "room:presence:write"];
  
  declare type RoomAccesses = Record<string, AccessType>;
  
  declare type UserType = "creator" | "editor" | "viewer";
  
  declare type RoomMetadata = {
    creatorId: string;
    email: string;
    title: string;
  };

  declare type DocumentListItem = {
    id: string;
    metadata: RoomMetadata;
    usersAccesses: RoomAccesses;
    createdAt: string;
    lastConnectionAt?: string;
  };

  declare type DocumentPerson = {
    email: string;
    name: string;
    avatar: string;
    color: string;
  };

  declare type DocumentRow = {
    id: string;
    title: string;
    isOwner: boolean;
    canEdit: boolean;
    canDelete: boolean;
    ownerName: string;
    ownerColor: string;
    sharing: string;
    activity: string;
    people: DocumentPerson[];
    peopleCount: number;
  };
  
  declare type User = {
    id: string;
    name: string;
    email: string;
    avatar: string;
    color: string;
    userType?: UserType;
  };
  
  declare type ShareResult = { error?: string };

  declare type ShareDocumentParams = {
    roomId: string;
    email: string;
    userType: UserType;
  };
  
  declare type UserTypeSelectorParams = {
    userType: string;
    setUserType: React.Dispatch<React.SetStateAction<UserType>>;
    onClickHandler?: (value: string) => void;
    label?: string;
  };
  
  declare type ShareDocumentDialogProps = {
    roomId: string;
    collaborators: User[];
    creatorId: string;
    currentUserType: UserType;
    currentUserEmail: string;
    title: string;
  };
  
  declare type HeaderProps = {
    children: React.ReactNode;
    className?: string;
    hideLogoOnMobile?: boolean;
  };
  
  declare type CollaboratorProps = {
    roomId: string;
    creatorId: string;
    collaborator: User;
    isYou: boolean;
    canManage: boolean;
  };
  
  declare type CollaborativeRoomProps = {
    roomId: string;
    roomMetadata: RoomMetadata;
    users: User[];
    currentUserType: UserType;
    currentUserEmail: string;
  };
  
  declare type DeleteModalProps = {
    roomId: string;
    title?: string;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
  };
  
  declare type ThreadWrapperProps = { thread: ThreadData<BaseMetadata> };