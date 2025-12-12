import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Newspaper, MessageCircle, TrendingUp, User } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Karakter avatarları (renkli initials)
const AVATAR_COLORS = [
  'from-blue-500 to-blue-600',
  'from-purple-500 to-purple-600',
  'from-pink-500 to-pink-600',
  'from-green-500 to-green-600',
  'from-yellow-500 to-yellow-600',
  'from-red-500 to-red-600'
];

const NEWS_CHANNELS = [
  { name: 'Spor Ajans', icon: '📺' },
  { name: 'Futbol Haber', icon: '⚽' },
  { name: 'Gündem Spor', icon: '📰' }
];

const COMMENTATORS = [
  { name: 'Ahmet Çakar', role: 'Spor Yorumcusu', avatar: 'AÇ' },
  { name: 'Erman Toroğlu', role: 'Futbol Yorumcusu', avatar: 'ET' },
  { name: 'Rıdvan Dilmen', role: 'Futbol Uzmanı', avatar: 'RD' }
];

export default function SocialMedia() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSocialMedia();
  }, []);

  const loadSocialMedia = async () => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    if (!oyuncuId) {
      navigate('/');
      return;
    }

    try {
      // AI yorumlarını getir (son 10 maç)
      const response = await axios.get(`${API}/career/status?oyuncu_id=${oyuncuId}`);
      
      // AI comments'leri al
      const commentsRes = await axios.get(`${API}/social-media/posts?oyuncu_id=${oyuncuId}`);
      setPosts(commentsRes.data || []);
    } catch (error) {
      console.error(error);
      toast.error('Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-anton text-blue-400 animate-pulse">YÜKLENIYOR...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6" data-testid="social-media-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <MessageCircle className="w-16 h-16 text-blue-400" strokeWidth={3} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
            SOSYAL MEDYA
          </h1>
          <p className="text-base sm:text-lg font-outfit text-slate-300">Haberler & Yorumlar</p>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-2">
          <Button className="arcade-btn bg-blue-500/20 text-blue-400 border-b-2 border-blue-500">
            <Newspaper className="w-4 h-4 mr-2" />
            Haberler
          </Button>
          <Button className="arcade-btn bg-purple-500/20 text-purple-400 border-b-2 border-purple-500">
            <MessageCircle className="w-4 h-4 mr-2" />
            Yorumlar
          </Button>
          <Button className="arcade-btn bg-pink-500/20 text-pink-400 border-b-2 border-pink-500">
            <TrendingUp className="w-4 h-4 mr-2" />
            Trendler
          </Button>
        </div>

        {/* Posts Feed */}
        <div className="space-y-4">
          {posts.length > 0 ? (
            posts.map((post, idx) => {
              const colorIdx = idx % AVATAR_COLORS.length;
              const isNews = post.tip === 'medya';
              const isCommentator = post.tip === 'teknik_direktor';
              
              let author = { name: 'Taraftar', avatar: 'T', role: 'Taraftar' };
              
              if (isNews) {
                const channel = NEWS_CHANNELS[idx % NEWS_CHANNELS.length];
                author = { name: channel.name, avatar: channel.icon, role: 'Haber Kanalı' };
              } else if (isCommentator) {
                const commentator = COMMENTATORS[idx % COMMENTATORS.length];
                author = commentator;
              }

              return (
                <Card key={post.id || idx} className="bg-slate-800/90 backdrop-blur-md border border-white/10 p-4 hover:border-white/20 transition-all">
                  {/* Author Info */}
                  <div className="flex items-center gap-3 mb-3">
                    {typeof author.avatar === 'string' && author.avatar.length <= 2 ? (
                      <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${AVATAR_COLORS[colorIdx]} flex items-center justify-center flex-shrink-0`}>
                        <span className="text-white font-anton text-lg">{author.avatar}</span>
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center flex-shrink-0 text-2xl">
                        {author.avatar}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-anton text-white text-sm sm:text-base truncate">{author.name}</h3>
                      <p className="text-xs font-outfit text-slate-400">{author.role || 'Taraftar'}</p>
                    </div>
                    {isNews && <Newspaper className="w-5 h-5 text-blue-400" />}
                    {isCommentator && <MessageCircle className="w-5 h-5 text-purple-400" />}
                  </div>

                  {/* Content */}
                  <p className="font-outfit text-slate-200 text-sm sm:text-base leading-relaxed">
                    {post.yorum}
                  </p>

                  {/* Footer */}
                  <div className="flex items-center gap-4 mt-3 text-xs font-outfit text-slate-500">
                    <span>{new Date(post.created_at).toLocaleDateString('tr-TR')}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-3 h-3" />
                      {Math.floor(Math.random() * 500) + 50}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      {Math.floor(Math.random() * 200) + 20}
                    </span>
                  </div>
                </Card>
              );
            })
          ) : (
            <Card className="bg-slate-800/90 p-8 text-center">
              <MessageCircle className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-lg font-outfit text-slate-300">Henüz haber veya yorum yok.</p>
              <p className="text-sm font-outfit text-slate-400 mt-2">Maç oynadıkça medyada yer alacaksın!</p>
            </Card>
          )}
        </div>

        {/* Back Button */}
        <Button
          onClick={() => navigate('/career-hub')}
          className="w-full arcade-btn bg-slate-600 hover:bg-slate-700 text-white py-6 border-b-4 border-slate-800"
        >
          Kariyere Dön
        </Button>
      </div>
    </div>
  );
}
