"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import {
  BookOpen,
  Users,
  TrendingUp,
  Clock,
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Calendar,
  Star,
  Filter,
  Download,
  Bell,
  Settings,
  LogOut,
  Loader2,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, auth } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [isEditBookOpen, setIsEditBookOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [isViewBookOpen, setIsViewBookOpen] = useState(false);
  const [viewingBook, setViewingBook] = useState(null);

  const openViewBookDialog = (book) => {
    setViewingBook(book);
    setIsViewBookOpen(true);
  };
  const [isViewUserOpen, setIsViewUserOpen] = useState(false);
  const [viewingUser, setViewingUser] = useState(null);

  const openViewUserDialog = (user) => {
    setViewingUser(user);
    setIsViewUserOpen(true);
  };
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const openEditUserDialog = (user) => {
    setEditingUser(user);
    setIsEditUserOpen(true);
  };

  // Data states
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    monthlyBorrows: 0,
    overdueBooks: 0,
    changes: {},
  });
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [recentBorrows, setRecentBorrows] = useState([]);
  const [categoryStats, setCategoryStats] = useState([]);

  // Pagination states
  const [booksPagination, setBooksPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
  });
  const [usersPagination, setUsersPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
  });
  const [borrowsPagination, setBorrowsPagination] = useState({
    current: 1,
    pages: 1,
    total: 0,
  });
  const handleExportPDF = async () => {
    const reportElement = document.getElementById("report-content");
    if (!reportElement) return;

    const canvas = await html2canvas(reportElement, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save("bao_cao_thong_ke.pdf");
  };

  // Loading states for different sections
  const [booksLoading, setBooksLoading] = useState(false);
  const [usersLoading, setUsersLoading] = useState(false);
  const [borrowsLoading, setBorrowsLoading] = useState(false);

  // Dialog states
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [newBookData, setNewBookData] = useState({
    title: "",
    author: "",
    isbn: "",
    category: "",
    description: "",
    publisher: "",
    publishYear: new Date().getFullYear(),
    pages: 1,
    copies: 1,
    language: "vietnamese",
  });

  useEffect(() => {
    // Check authentication
    if (!auth.isAuthenticated() || !auth.isAdmin()) {
      router.push("/login");
      return;
    }

    setUser(auth.getUser());
    loadDashboardData();
  }, [router]);

  const openEditBookDialog = (book) => {
    setEditingBook(book);
    setIsEditBookOpen(true);
  };
  // handle update user

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load dashboard stats
      const statsResponse = await api.getDashboardStats();
      if (statsResponse.success) {
        setStats(statsResponse.data);
      }

      // Load initial data for all tabs
      await Promise.all([
        loadBooks(),
        loadUsers(),
        loadRecentBorrows(),
        loadCategoryStats(),
      ]);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      toast({
        title: "Lỗi",
        description: "Không thể tải dữ liệu dashboard",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  // export user data
  const handleExportUsersToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      users.map((user) => ({
        HọTên: user.name,
        Email: user.email,
        NgàyThamGia: formatDate(user.joinDate),
        TongMuon: user.totalBorrowed,
        DangMuon: user.currentBorrowed,
        CapDo: user.level,
        TrangThai: user.status,
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "DanhSachNguoiDung");
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const data = new Blob([excelBuffer], {
      type: "application/octet-stream",
    });
    saveAs(data, "danh_sach_nguoi_dung.xlsx");
  };
  const handleUpdateUser = async (userData: any) => {
    if (!userData || !userData._id) {
      toast({
        title: "Lỗi",
        description: "Không tìm thấy người dùng cần cập nhật",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`/api/users/${userData._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      const result = await response.json();

      if (response.ok) {
        toast({
          title: "Thành công",
          description: "Đã cập nhật người dùng thành công",
        });
        setIsEditUserOpen(false);
        setEditingUser(null);
        loadUsers(); // Gọi lại danh sách người dùng
      } else if (result.errors) {
        result.errors.forEach((err: any) => {
          toast({
            title: `Lỗi ở trường ${err.path}`,
            description: err.msg,
            variant: "destructive",
          });
        });
      } else {
        toast({
          title: "Lỗi",
          description: result.message || "Không thể cập nhật người dùng",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("Error updating user:", error);
      toast({
        title: "Lỗi",
        description: error.message || "Đã xảy ra lỗi khi cập nhật người dùng",
        variant: "destructive",
      });
    }
  };

  const loadBooks = async (page = 1, search = "", category = "all") => {
    try {
      setBooksLoading(true);
      const params = {
        page,
        limit: 10,
        ...(search && { search }),
        ...(category !== "all" && { category }),
      };

      const response = await api.getBooks(params);
      if (response.success) {
        setBooks(response.data);
        setBooksPagination(response.pagination);
      }
    } catch (error) {
      console.error("Error loading books:", error);
      toast({
        title: "Lỗi",
        description: "Không thể tải danh sách sách",
        variant: "destructive",
      });
    } finally {
      setBooksLoading(false);
    }
  };

  const loadUsers = async (page = 1, search = "", status = "") => {
    try {
      setUsersLoading(true);
      const params = {
        page,
        limit: 10,
        ...(search && { search }),
        ...(status && { status }),
      };

      const response = await api.getUsers(params);
      if (response.success) {
        setUsers(response.data);
        setUsersPagination(response.pagination);
      }
    } catch (error) {
      console.error("Error loading users:", error);
      toast({
        title: "Lỗi",
        description: "Không thể tải danh sách người dùng",
        variant: "destructive",
      });
    } finally {
      setUsersLoading(false);
    }
  };

  const loadRecentBorrows = async (page = 1) => {
    try {
      setBorrowsLoading(true);
      const params = { page, limit: 10 };

      const response = await api.getBorrows(params);
      if (response.success) {
        setRecentBorrows(response.data);
        setBorrowsPagination(response.pagination);
      }
    } catch (error) {
      console.error("Error loading borrows:", error);
      toast({
        title: "Lỗi",
        description: "Không thể tải danh sách mượn sách",
        variant: "destructive",
      });
    } finally {
      setBorrowsLoading(false);
    }
  };
  const handleUpdateBook = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const response = await api.updateBook(editingBook._id, editingBook);
      if (response.success) {
        toast({
          title: "Thành công",
          description: "Đã cập nhật sách thành công",
        });
        setIsEditBookOpen(false);
        setEditingBook(null);
        loadBooks();
      }
    } catch (error: any) {
      console.error("Error updating book:", error);
      if (error?.response?.data?.errors) {
        error.response.data.errors.forEach((err: any) => {
          toast({
            title: `Lỗi ở trường ${err.path}`,
            description: err.msg,
            variant: "destructive",
          });
        });
      } else {
        toast({
          title: "Lỗi",
          description: error.message || "Không thể cập nhật sách",
          variant: "destructive",
        });
      }
    }
  };

  const loadCategoryStats = async () => {
    try {
      const response = await api.getCategoryStats();
      if (response.success) {
        setCategoryStats(response.data);
      }
    } catch (error) {
      console.error("Error loading category stats:", error);
    }
  };

  const handleCreateBook = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      console.log("Creating book with data:", newBookData);
      const response = await api.createBook(newBookData);
      if (response.success) {
        toast({
          title: "Thành công",
          description: "Đã thêm sách mới thành công",
        });
        setIsAddBookOpen(false);
        setNewBookData({
          title: "",
          author: "",
          isbn: "",
          category: "",
          description: "",
          publisher: "",
          publishYear: new Date().getFullYear(),
          pages: 1,
          copies: 1,
          language: "vietnamese",
        });
        loadBooks(); // Reload books list
      }
    } catch (error: any) {
      console.error("Error creating book:", error);

      // Trường hợp có lỗi từ server trả về dạng errors[]
      if (error?.response?.data?.errors) {
        error.response.data.errors.forEach((err: any) => {
          toast({
            title: `Lỗi ở trường ${err.path}`,
            description: err.msg,
            variant: "destructive",
          });
        });
      } else {
        // Nếu không rõ, thì báo lỗi chung
        toast({
          title: "Lỗi",
          description: error.message || "Không thể thêm sách mới",
          variant: "destructive",
        });
      }
    }
  };

  const handleDeleteBook = async (bookId) => {
    if (!confirm("Bạn có chắc chắn muốn xóa sách này?")) return;

    try {
      const response = await api.deleteBook(bookId);
      if (response.success) {
        toast({
          title: "Thành công",
          description: "Đã xóa sách thành công",
        });
        loadBooks(); // Reload books list
      }
    } catch (error) {
      console.log("Error deleting book:", error);
      toast({
        title: "Lỗi",
        description: error.message || "Không thể xóa sách",
        variant: "destructive",
      });
    }
  };

  const handleUpdateUserStatus = async (userId, newStatus) => {
    try {
      const response = await api.updateUserStatus(userId, newStatus);
      if (response.success) {
        toast({
          title: "Thành công",
          description: "Đã cập nhật trạng thái người dùng",
        });
        loadUsers(); // Reload users list
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: error.message || "Không thể cập nhật trạng thái",
        variant: "destructive",
      });
    }
  };

  const handleExtendBorrow = async (borrowId) => {
    try {
      const response = await api.extendBorrow(borrowId);
      if (response.success) {
        toast({
          title: "Thành công",
          description: "Đã gia hạn mượn sách thành công",
        });
        loadRecentBorrows(); // Reload borrows list
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: error.message || "Không thể gia hạn",
        variant: "destructive",
      });
    }
  };

  const handleReturnBook = async (borrowId) => {
    try {
      const response = await api.returnBook(borrowId);
      if (response.success) {
        toast({
          title: "Thành công",
          description: "Đã trả sách thành công",
        });
        loadRecentBorrows(); // Reload borrows list
        loadDashboardData(); // Reload stats
      }
    } catch (error) {
      toast({
        title: "Lỗi",
        description: error.message || "Không thể trả sách",
        variant: "destructive",
      });
    }
  };

  const handleLogout = () => {
    auth.logout();
    router.push("/login");
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">Hoạt động</Badge>;
      case "suspended":
        return <Badge className="bg-red-100 text-red-800">Tạm khóa</Badge>;
      case "overdue":
        return <Badge className="bg-orange-100 text-orange-800">Quá hạn</Badge>;
      case "returned":
        return <Badge className="bg-blue-100 text-blue-800">Đã trả</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getLevelBadge = (level) => {
    const colors = {
      Gold: "bg-yellow-100 text-yellow-800",
      Silver: "bg-gray-100 text-gray-800",
      Bronze: "bg-orange-100 text-orange-800",
      Platinum: "bg-purple-100 text-purple-800",
    };
    return (
      <Badge className={colors[level] || "bg-gray-100 text-gray-800"}>
        {level}
      </Badge>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  // Search handlers
  const handleBookSearch = (e) => {
    e.preventDefault();
    loadBooks(1, searchTerm, selectedCategory);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    loadBooks(1, searchTerm, category);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-blue-600 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <h1 className="ml-2 text-xl font-semibold text-gray-900">
                LibraryHub Admin
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                <Bell className="h-4 w-4 mr-2" />
                Thông báo
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Cài đặt
              </Button>
              <div className="flex items-center space-x-2">
                <Avatar>
                  <AvatarImage src="/placeholder.svg?height=32&width=32" />
                  <AvatarFallback>
                    {user?.name?.charAt(0) || "A"}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{user?.name}</span>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Tổng quan</TabsTrigger>
            <TabsTrigger value="books">Quản lý sách</TabsTrigger>
            <TabsTrigger value="users">Quản lý người dùng</TabsTrigger>
            <TabsTrigger value="borrows">Quản lý mượn trả</TabsTrigger>
            <TabsTrigger value="reports">Báo cáo</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Tổng số sách
                  </CardTitle>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.totalBooks.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {stats.changes.books} so với tháng trước
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Thành viên
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.totalUsers.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {stats.changes.users} so với tháng trước
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Lượt mượn/tháng
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.monthlyBorrows.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {stats.changes.borrows} so với tháng trước
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Sách quá hạn
                  </CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.overdueBooks}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.changes.overdue} so với tháng trước
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Hoạt động mượn sách gần đây</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentBorrows.slice(0, 5).map((borrow) => (
                      <div
                        key={borrow._id}
                        className="flex items-center justify-between"
                      >
                        <div>
                          <p className="font-medium">{borrow.user?.name}</p>
                          <p className="text-sm text-gray-500">
                            {borrow.book?.title}
                          </p>
                        </div>
                        <div className="text-right">
                          {getStatusBadge(borrow.status)}
                          <p className="text-xs text-gray-500 mt-1">
                            {formatDate(borrow.borrowDate)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Sách được mượn nhiều nhất</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {books.slice(0, 5).map((book) => (
                      <div
                        key={book._id}
                        className="flex items-center space-x-4"
                      >
                        <img
                          src={
                            book.image || "/placeholder.svg?height=60&width=40"
                          }
                          alt={book.title}
                          className="w-10 h-14 object-cover rounded"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-sm">{book.title}</p>
                          <p className="text-xs text-gray-500">{book.author}</p>
                          <div className="flex items-center mt-1">
                            <Star className="h-3 w-3 text-yellow-400 fill-current" />
                            <span className="text-xs text-gray-500 ml-1">
                              {book.rating}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">
                            {book.totalBorrows} lượt
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Books Management Tab */}
          <TabsContent value="books" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Quản lý sách</h2>
              <Dialog open={isAddBookOpen} onOpenChange={setIsAddBookOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Thêm sách mới
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Thêm sách mới</DialogTitle>
                    <DialogDescription>
                      Nhập thông tin chi tiết của sách mới
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateBook}>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="title">Tiêu đề</Label>
                        <Input
                          id="title"
                          placeholder="Nhập tiêu đề sách"
                          value={newBookData.title}
                          onChange={(e) =>
                            setNewBookData({
                              ...newBookData,
                              title: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="author">Tác giả</Label>
                        <Input
                          id="author"
                          placeholder="Nhập tên tác giả"
                          value={newBookData.author}
                          onChange={(e) =>
                            setNewBookData({
                              ...newBookData,
                              author: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="isbn">ISBN</Label>
                        <Input
                          id="isbn"
                          placeholder="Nhập mã ISBN"
                          value={newBookData.isbn}
                          onChange={(e) =>
                            setNewBookData({
                              ...newBookData,
                              isbn: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="category">Danh mục</Label>
                        <Select
                          value={newBookData.category}
                          onValueChange={(value) =>
                            setNewBookData({ ...newBookData, category: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn danh mục" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Công nghệ">Công nghệ</SelectItem>
                            <SelectItem value="Thiết kế">Thiết kế</SelectItem>
                            <SelectItem value="Khoa học">Khoa học</SelectItem>
                            <SelectItem value="Kinh doanh">
                              Kinh doanh
                            </SelectItem>
                            <SelectItem value="Văn học">Văn học</SelectItem>
                            <SelectItem value="Lịch sử">Lịch sử</SelectItem>
                            <SelectItem value="Khác">Khác</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="copies">Số bản</Label>
                        <Input
                          id="copies"
                          type="number"
                          placeholder="Nhập số bản"
                          value={newBookData.copies}
                          onChange={(e) =>
                            setNewBookData({
                              ...newBookData,
                              copies: parseInt(e.target.value),
                            })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pages">Số trang</Label>
                        <Input
                          id="pages"
                          type="number"
                          placeholder="Nhập số trang"
                          value={newBookData.pages}
                          onChange={(e) =>
                            setNewBookData({
                              ...newBookData,
                              pages: parseInt(e.target.value) || 1,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="publisher">Nhà xuất bản</Label>
                        <Input
                          id="publisher"
                          placeholder="Nhập nhà xuất bản"
                          value={newBookData.publisher}
                          onChange={(e) =>
                            setNewBookData({
                              ...newBookData,
                              publisher: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="col-span-2 space-y-2">
                        <Label htmlFor="description">Mô tả</Label>
                        <Textarea
                          id="description"
                          placeholder="Nhập mô tả sách"
                          value={newBookData.description}
                          onChange={(e) =>
                            setNewBookData({
                              ...newBookData,
                              description: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2 mt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsAddBookOpen(false)}
                      >
                        Hủy
                      </Button>
                      <Button type="submit">Thêm sách</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
              <Dialog open={isEditBookOpen} onOpenChange={setIsEditBookOpen}>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Chỉnh sửa sách</DialogTitle>
                    <DialogDescription>
                      Cập nhật thông tin sách
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleUpdateBook}>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-title">Tiêu đề</Label>
                        <Input
                          id="edit-title"
                          value={editingBook?.title || ""}
                          onChange={(e) =>
                            setEditingBook({
                              ...editingBook,
                              title: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-author">Tác giả</Label>
                        <Input
                          id="edit-author"
                          value={editingBook?.author || ""}
                          onChange={(e) =>
                            setEditingBook({
                              ...editingBook,
                              author: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-isbn">ISBN</Label>
                        <Input
                          id="edit-isbn"
                          value={editingBook?.isbn || ""}
                          onChange={(e) =>
                            setEditingBook({
                              ...editingBook,
                              isbn: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-category">Danh mục</Label>
                        <Select
                          value={editingBook?.category || ""}
                          onValueChange={(value) =>
                            setEditingBook({ ...editingBook, category: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn danh mục" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Công nghệ">Công nghệ</SelectItem>
                            <SelectItem value="Thiết kế">Thiết kế</SelectItem>
                            <SelectItem value="Khoa học">Khoa học</SelectItem>
                            <SelectItem value="Kinh doanh">
                              Kinh doanh
                            </SelectItem>
                            <SelectItem value="Văn học">Văn học</SelectItem>
                            <SelectItem value="Lịch sử">Lịch sử</SelectItem>
                            <SelectItem value="Khác">Khác</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-pages">Số trang</Label>
                        <Input
                          id="edit-pages"
                          type="number"
                          value={editingBook?.pages || 1}
                          onChange={(e) =>
                            setEditingBook({
                              ...editingBook,
                              pages: parseInt(e.target.value),
                            })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-copies">Số bản</Label>
                        <Input
                          id="edit-copies"
                          type="number"
                          value={editingBook?.copies || 1}
                          onChange={(e) =>
                            setEditingBook({
                              ...editingBook,
                              copies: parseInt(e.target.value),
                            })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="edit-publisher">Nhà xuất bản</Label>
                        <Input
                          id="edit-publisher"
                          value={editingBook?.publisher || ""}
                          onChange={(e) =>
                            setEditingBook({
                              ...editingBook,
                              publisher: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="col-span-2 space-y-2">
                        <Label htmlFor="edit-description">Mô tả</Label>
                        <Textarea
                          id="edit-description"
                          value={editingBook?.description || ""}
                          onChange={(e) =>
                            setEditingBook({
                              ...editingBook,
                              description: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2 mt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsEditBookOpen(false)}
                      >
                        Hủy
                      </Button>
                      <Button type="submit">Lưu</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
              <Dialog open={isViewBookOpen} onOpenChange={setIsViewBookOpen}>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Chi tiết sách</DialogTitle>
                    <DialogDescription>
                      Thông tin chi tiết của sách
                    </DialogDescription>
                  </DialogHeader>
                  {viewingBook && (
                    <div className="space-y-2">
                      <p>
                        <strong>Tiêu đề:</strong> {viewingBook.title}
                      </p>
                      <p>
                        <strong>Tác giả:</strong> {viewingBook.author}
                      </p>
                      <p>
                        <strong>ISBN:</strong> {viewingBook.isbn}
                      </p>
                      <p>
                        <strong>Danh mục:</strong> {viewingBook.category}
                      </p>
                      <p>
                        <strong>Số bản:</strong> {viewingBook.copies}
                      </p>
                      <p>
                        <strong>Số trang:</strong> {viewingBook.pages}
                      </p>
                      <p>
                        <strong>Nhà xuất bản:</strong> {viewingBook.publisher}
                      </p>
                      <p>
                        <strong>Năm xuất bản:</strong> {viewingBook.publishYear}
                      </p>
                      <p>
                        <strong>Ngôn ngữ:</strong> {viewingBook.language}
                      </p>
                      <p>
                        <strong>Mô tả:</strong> {viewingBook.description}
                      </p>
                    </div>
                  )}
                  <div className="flex justify-end mt-4">
                    <Button
                      variant="outline"
                      onClick={() => setIsViewBookOpen(false)}
                    >
                      Đóng
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Search and Filter */}
            <form onSubmit={handleBookSearch} className="flex space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Tìm kiếm sách..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select
                value={selectedCategory}
                onValueChange={handleCategoryChange}
              >
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Chọn danh mục" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả danh mục</SelectItem>
                  <SelectItem value="Công nghệ">Công nghệ</SelectItem>
                  <SelectItem value="Thiết kế">Thiết kế</SelectItem>
                  <SelectItem value="Khoa học">Khoa học</SelectItem>
                  <SelectItem value="Kinh doanh">Kinh doanh</SelectItem>
                  <SelectItem value="Văn học">Văn học</SelectItem>
                  <SelectItem value="Lịch sử">Lịch sử</SelectItem>
                  <SelectItem value="Khác">Khác</SelectItem>
                </SelectContent>
              </Select>
              <Button type="submit" variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Tìm kiếm
              </Button>
            </form>

            {/* Books Table */}
            <Card>
              <CardContent className="p-0">
                {booksLoading ? (
                  <div className="flex items-center justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                    <span className="ml-2">Đang tải...</span>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Sách</TableHead>
                        <TableHead>Tác giả</TableHead>
                        <TableHead>Danh mục</TableHead>
                        <TableHead>ISBN</TableHead>
                        <TableHead>Tình trạng</TableHead>
                        <TableHead>Đánh giá</TableHead>
                        <TableHead>Thao tác</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {books.map((book) => (
                        <TableRow key={book._id}>
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <img
                                src={
                                  book.image ||
                                  "/placeholder.svg?height=60&width=40"
                                }
                                alt={book.title}
                                className="w-10 h-14 object-cover rounded"
                              />
                              <div>
                                <p className="font-medium">{book.title}</p>
                                <p className="text-sm text-gray-500">
                                  {book.available}/{book.copies} có sẵn
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{book.author}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{book.category}</Badge>
                          </TableCell>
                          <TableCell className="font-mono text-sm">
                            {book.isbn}
                          </TableCell>
                          <TableCell>{getStatusBadge(book.status)}</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <Star className="h-4 w-4 text-yellow-400 fill-current" />
                              <span className="ml-1">{book.rating}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openViewBookDialog(book)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>

                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openEditBookDialog(book)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>

                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteBook(book._id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            {/* Pagination for Books */}
            {booksPagination.pages > 1 && (
              <div className="flex justify-center space-x-2">
                <Button
                  variant="outline"
                  disabled={booksPagination.current === 1}
                  onClick={() =>
                    loadBooks(
                      booksPagination.current - 1,
                      searchTerm,
                      selectedCategory
                    )
                  }
                >
                  Trước
                </Button>
                <span className="flex items-center px-4">
                  Trang {booksPagination.current} / {booksPagination.pages}
                </span>
                <Button
                  variant="outline"
                  disabled={booksPagination.current === booksPagination.pages}
                  onClick={() =>
                    loadBooks(
                      booksPagination.current + 1,
                      searchTerm,
                      selectedCategory
                    )
                  }
                >
                  Sau
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Users Management Tab */}
          <TabsContent value="users" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Quản lý người dùng</h2>
              <Button variant="outline" onClick={handleExportUsersToExcel}>
                <Download className="h-4 w-4 mr-2" />
                Xuất danh sách
              </Button>
            </div>

            {/* Users Table */}
            <Card>
              <CardContent className="p-0">
                {usersLoading ? (
                  <div className="flex items-center justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                    <span className="ml-2">Đang tải...</span>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Người dùng</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Ngày tham gia</TableHead>
                        <TableHead>Tổng mượn</TableHead>
                        <TableHead>Đang mượn</TableHead>
                        <TableHead>Cấp độ</TableHead>
                        <TableHead>Trạng thái</TableHead>
                        <TableHead>Thao tác</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user._id}>
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <Avatar>
                                <AvatarImage
                                  src={
                                    user.avatar ||
                                    "/placeholder.svg?height=40&width=40"
                                  }
                                />
                                <AvatarFallback>
                                  {user.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{user.name}</p>
                                <p className="text-sm text-gray-500">
                                  ID: {user._id.slice(-6)}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>{formatDate(user.joinDate)}</TableCell>
                          <TableCell>{user.totalBorrowed}</TableCell>
                          <TableCell>{user.currentBorrowed}</TableCell>
                          <TableCell>{getLevelBadge(user.level)}</TableCell>
                          <TableCell>{getStatusBadge(user.status)}</TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openViewUserDialog(user)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>

                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openEditUserDialog(user)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>

                              {user.status === "active" ? (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    handleUpdateUserStatus(
                                      user._id,
                                      "suspended"
                                    )
                                  }
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              ) : (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    handleUpdateUserStatus(user._id, "active")
                                  }
                                >
                                  <CheckCircle className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
            <Dialog open={isViewUserOpen} onOpenChange={setIsViewUserOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Thông tin người dùng</DialogTitle>
                  <DialogDescription>Xem chi tiết thông tin</DialogDescription>
                </DialogHeader>
                {viewingUser && (
                  <div className="space-y-2">
                    <p>
                      <strong>Họ tên:</strong> {viewingUser.name}
                    </p>
                    <p>
                      <strong>Email:</strong> {viewingUser.email}
                    </p>
                    <p>
                      <strong>Ngày tham gia:</strong>{" "}
                      {formatDate(viewingUser.joinDate)}
                    </p>
                    <p>
                      <strong>Tổng mượn:</strong> {viewingUser.totalBorrowed}
                    </p>
                    <p>
                      <strong>Đang mượn:</strong> {viewingUser.currentBorrowed}
                    </p>
                    <p>
                      <strong>Cấp độ:</strong> {viewingUser.level}
                    </p>
                    <p>
                      <strong>Trạng thái:</strong> {viewingUser.status}
                    </p>
                  </div>
                )}
                <div className="flex justify-end mt-4">
                  <Button
                    variant="outline"
                    onClick={() => setIsViewUserOpen(false)}
                  >
                    Đóng
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Chỉnh sửa người dùng</DialogTitle>
                  <DialogDescription>Cập nhật thông tin</DialogDescription>
                </DialogHeader>
                {editingUser && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleUpdateUser(editingUser);
                    }}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="edit-name">Họ tên</Label>
                      <Input
                        id="edit-name"
                        value={editingUser.name}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            name: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="edit-email">Email</Label>
                      <Input
                        id="edit-email"
                        value={editingUser.email}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            email: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="edit-level">Cấp độ</Label>
                      <Select
                        value={editingUser.level}
                        onValueChange={(value) =>
                          setEditingUser({ ...editingUser, level: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn cấp độ" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="basic">Basic</SelectItem>
                          <SelectItem value="premium">Premium</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex justify-end space-x-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsEditUserOpen(false)}
                      >
                        Hủy
                      </Button>
                      <Button type="submit">Lưu</Button>
                    </div>
                  </form>
                )}
              </DialogContent>
            </Dialog>

            {/* Pagination for Users */}
            {usersPagination.pages > 1 && (
              <div className="flex justify-center space-x-2">
                <Button
                  variant="outline"
                  disabled={usersPagination.current === 1}
                  onClick={() => loadUsers(usersPagination.current - 1)}
                >
                  Trước
                </Button>
                <span className="flex items-center px-4">
                  Trang {usersPagination.current} / {usersPagination.pages}
                </span>
                <Button
                  variant="outline"
                  disabled={usersPagination.current === usersPagination.pages}
                  onClick={() => loadUsers(usersPagination.current + 1)}
                >
                  Sau
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Borrows Management Tab */}
          <TabsContent value="borrows" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Quản lý mượn trả</h2>
              <div className="flex space-x-2">
                <Button variant="outline">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Sách quá hạn
                </Button>
                <Button variant="outline">
                  <Calendar className="h-4 w-4 mr-2" />
                  Lịch trả sách
                </Button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Đang mượn</p>
                      <p className="text-2xl font-bold">
                        {
                          recentBorrows.filter((b) => b.status === "active")
                            .length
                        }
                      </p>
                    </div>
                    <BookOpen className="h-8 w-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Quá hạn</p>
                      <p className="text-2xl font-bold text-red-600">
                        {
                          recentBorrows.filter((b) => b.status === "overdue")
                            .length
                        }
                      </p>
                    </div>
                    <AlertTriangle className="h-8 w-8 text-red-500" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Đã trả</p>
                      <p className="text-2xl font-bold">
                        {
                          recentBorrows.filter((b) => b.status === "returned")
                            .length
                        }
                      </p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Tổng cộng</p>
                      <p className="text-2xl font-bold">
                        {borrowsPagination.total}
                      </p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Borrows Table */}
            <Card>
              <CardHeader>
                <CardTitle>Danh sách mượn sách</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {borrowsLoading ? (
                  <div className="flex items-center justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                    <span className="ml-2">Đang tải...</span>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Người mượn</TableHead>
                        <TableHead>Sách</TableHead>
                        <TableHead>Ngày mượn</TableHead>
                        <TableHead>Hạn trả</TableHead>
                        <TableHead>Trạng thái</TableHead>
                        <TableHead>Thao tác</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentBorrows.map((borrow) => (
                        <TableRow key={borrow._id}>
                          <TableCell>
                            <div className="font-medium">
                              {borrow.user?.name}
                            </div>
                          </TableCell>
                          <TableCell>{borrow.book?.title}</TableCell>
                          <TableCell>{formatDate(borrow.borrowDate)}</TableCell>
                          <TableCell>{formatDate(borrow.dueDate)}</TableCell>
                          <TableCell>{getStatusBadge(borrow.status)}</TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              {borrow.status === "active" && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      handleExtendBorrow(borrow._id)
                                    }
                                  >
                                    Gia hạn
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleReturnBook(borrow._id)}
                                  >
                                    Trả sách
                                  </Button>
                                </>
                              )}
                              {borrow.status === "overdue" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleReturnBook(borrow._id)}
                                >
                                  Trả sách
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            {/* Pagination for Borrows */}
            {borrowsPagination.pages > 1 && (
              <div className="flex justify-center space-x-2">
                <Button
                  variant="outline"
                  disabled={borrowsPagination.current === 1}
                  onClick={() =>
                    loadRecentBorrows(borrowsPagination.current - 1)
                  }
                >
                  Trước
                </Button>
                <span className="flex items-center px-4">
                  Trang {borrowsPagination.current} / {borrowsPagination.pages}
                </span>
                <Button
                  variant="outline"
                  disabled={
                    borrowsPagination.current === borrowsPagination.pages
                  }
                  onClick={() =>
                    loadRecentBorrows(borrowsPagination.current + 1)
                  }
                >
                  Sau
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Báo cáo & Thống kê</h2>
              <Button onClick={handleExportPDF}>
                <Download className="h-4 w-4 mr-2" />
                Xuất báo cáo
              </Button>
            </div>

            {/* ✅ Phần cần xuất báo cáo */}
            <div
              id="report-content"
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              <Card>
                <CardHeader>
                  <CardTitle>Thống kê theo danh mục</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {categoryStats.map((data, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                          <span className="text-sm font-medium">
                            {data.category}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">
                            {data.count}
                          </div>
                          <div className="text-xs text-gray-500">
                            {data.percentage}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Báo cáo chi tiết</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 border rounded-lg">
                      <h3 className="font-semibold text-lg">
                        Tỷ lệ trả đúng hạn
                      </h3>
                      <p className="text-3xl font-bold text-green-600 mt-2">
                        94.2%
                      </p>
                      <p className="text-sm text-gray-500 mt-1">Tháng này</p>
                    </div>
                    <div className="text-center p-4 border rounded-lg">
                      <h3 className="font-semibold text-lg">
                        Thời gian mượn TB
                      </h3>
                      <p className="text-3xl font-bold text-blue-600 mt-2">
                        18.5
                      </p>
                      <p className="text-sm text-gray-500 mt-1">Ngày</p>
                    </div>
                    <div className="text-center p-4 border rounded-lg">
                      <h3 className="font-semibold text-lg">Độ hài lòng</h3>
                      <p className="text-3xl font-bold text-yellow-600 mt-2">
                        4.7/5
                      </p>
                      <p className="text-sm text-gray-500 mt-1">Đánh giá TB</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
