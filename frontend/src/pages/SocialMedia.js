import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { MessageCircle, Heart, Users, Send, TrendingUp, ArrowLeft, Newspaper } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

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

const POST_TEMPLATES = [
  { text: '🏆 Harika bir galibiyet! Takım ruhuyla başarıya!', tip: 'takim' },
  { text: '⚽ GOL! Sahada elimden gelenin en iyisini yapıyorum!', tip: 'gol' },
  { text: '💪 Antrenmanlarımız çok iyi gidiyor. Formamız yerinde!', tip: 'antrenman' },
  { text: '🎯 Yeni hedeflere doğru ilerliyoruz!', tip: 'basari' },
  { text: '🙏 Taraftarlarımız harikaydı! Teşekkürler!', tip: 'takim' }
];

export default function SocialMedia() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all'); // all, my-posts, news
  const [userPosts, setUserPosts] = useState([]);
  const [aiComments, setAiComments] = useState([]);
  const [stats, setStats] = useState({ takipci_sayisi: 0, sohret: 0, post_sayisi: 0 });
  const [newPost, setNewPost] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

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
      const [postsRes, statsRes] = await Promise.all([
        axios.get(`${API}/social-media/posts?oyuncu_id=${oyuncuId}`),
        axios.get(`${API}/social-media/stats?oyuncu_id=${oyuncuId}`)
      ]);
      
      setUserPosts(postsRes.data.user_posts || []);
      setAiComments(postsRes.data.ai_comments || []);
      setStats(statsRes.data);
    } catch (error) {
      console.error(error);
      toast.error('Sosyal medya yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handlePost = async (content, tip = 'takim') => {
    const oyuncuId = localStorage.getItem('oyuncu_id');
    setPosting(true);

    try {
      const response = await axios.post(
        `${API}/social-media/post?oyuncu_id=${oyuncuId}&icerik=${encodeURIComponent(content)}&tip=${tip}`
      );
      
      toast.success(`📱 Post paylaşıldı! +${response.data.takipci_artis} takipçi!`);
      setNewPost('');
      loadSocialMedia();
    } catch (error) {
      console.error(error);
      toast.error('Post paylaşılamadı');
    } finally {
      setPosting(false);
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
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <MessageCircle className="w-16 h-16 text-blue-400" strokeWidth={3} />
          </div>
          <h1 className="text-4xl sm:text-5xl font-anton uppercase text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
            SOSYAL MEDYA
          </h1>
          <p className="text-base sm:text-lg font-outfit text-slate-300">Haberler, Yorumlar & Postlar</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-600/20 border-blue-500/50 p-4 text-center">
            <Users className="w-8 h-8 text-blue-400 mx-auto mb-2" />
            <div className="text-3xl font-anton text-white">{stats.takipci_sayisi.toLocaleString()}</div>
            <div className="text-xs text-slate-400 font-outfit">Takipçi</div>
          </Card>
          
          <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-600/20 border-yellow-500/50 p-4 text-center">
            <TrendingUp className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
            <div className="text-3xl font-anton text-white">{stats.sohret}/100</div>
            <div className="text-xs text-slate-400 font-outfit">Şöhret</div>
          </Card>
          
          <Card className="bg-gradient-to-br from-purple-500/20 to-pink-600/20 border-purple-500/50 p-4 text-center">
            <MessageCircle className="w-8 h-8 text-purple-400 mx-auto mb-2" />
            <div className="text-3xl font-anton text-white">{stats.post_sayisi}</div>
            <div className="text-xs text-slate-400 font-outfit">Post</div>
          </Card>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-2">
          <Button 
            onClick={() => setActiveTab('all')}
            className={`arcade-btn ${activeTab === 'all' ? 'bg-blue-500 border-b-4 border-blue-700' : 'bg-blue-500/20 border-b-2 border-blue-500'} text-white`}
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            Tümü
          </Button>
          <Button 
            onClick={() => setActiveTab('my-posts')}
            className={`arcade-btn ${activeTab === 'my-posts' ? 'bg-purple-500 border-b-4 border-purple-700' : 'bg-purple-500/20 border-b-2 border-purple-500'} text-white`}
          >
            <Users className="w-4 h-4 mr-2" />
            Postlarım
          </Button>
          <Button 
            onClick={() => setActiveTab('news')}
            className={`arcade-btn ${activeTab === 'news' ? 'bg-pink-500 border-b-4 border-pink-700' : 'bg-pink-500/20 border-b-2 border-pink-500'} text-white`}
          >
            <Newspaper className="w-4 h-4 mr-2" />
            Haberler
          </Button>
        </div>

        {/* Post Oluştur */}
        {activeTab === 'my-posts' && (
          <Card className="bg-slate-800/90 border-2 border-slate-700 p-6">
            <h3 className="text-xl font-anton text-white mb-4">📱 YENİ POST PAYLAŞ</h3>
            
            <textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="Ne düşünüyorsun?"
              className="w-full bg-slate-900 border-2 border-slate-700 rounded-lg p-4 text-white font-outfit resize-none focus:border-blue-500 focus:outline-none"
              rows={3}
              maxLength={280}
            />
            
            <div className="flex justify-between items-center mt-4">
              <span className="text-sm text-slate-400 font-outfit">{newPost.length}/280</span>
              <Button
                onClick={() => handlePost(newPost, 'takim')}
                disabled={posting || newPost.length < 5}
                className="arcade-btn bg-gradient-to-r from-blue-500 to-blue-600 text-white py-2 px-6 border-b-4 border-blue-700"
              >
                <Send className="w-4 h-4 mr-2" />
                <span className="font-anton">PAYLAŞ</span>
              </Button>
            </div>
            
            <div className="mt-4 space-y-2">
              <div className="text-sm text-slate-400 font-outfit">Hızlı şablonlar:</div>
              <div className="flex flex-wrap gap-2">
                {POST_TEMPLATES.map((template, idx) => (
                  <button
                    key={idx}
                    onClick={() => setNewPost(template.text)}
                    className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 px-3 py-1 rounded-full font-outfit transition-colors"
                  >
                    {template.text.substring(0, 30)}...
                  </button>
                ))}
              </div>
            </div>
          </Card>
        )}

        {/* Content based on active tab */}
        <div className="space-y-4">
          {activeTab === 'all' && (
            <>
              {/* Kullanıcı Postları */}
              {userPosts.slice(0, 3).map((post) => (
                <Card key={post.id} className="bg-slate-800/90 border-2 border-slate-700 p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-anton text-white mb-2">Sen</h3>
                      <p className="text-base font-outfit text-slate-200 mb-3">{post.icerik}</p>
                      <div className="flex items-center gap-4 text-sm text-slate-400 font-outfit">
                        <span className="flex items-center gap-1">
                          <Heart className="w-4 h-4" />
                          {post.begeni.toLocaleString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="w-4 h-4" />
                          {post.yorum_sayisi}
                        </span>
                        <span className="ml-auto text-xs">
                          {new Date(post.created_at).toLocaleDateString('tr-TR')}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}

              {/* AI Yorumları */}
              {aiComments.map((comment, idx) => {
                const colorIdx = idx % AVATAR_COLORS.length;
                const isNews = comment.tip === 'medya';
                const isCommentator = comment.tip === 'teknik_direktor';
                
                let author = { name: 'Taraftar', avatar: 'T', role: 'Taraftar' };
                
                if (isNews) {
                  const channel = NEWS_CHANNELS[idx % NEWS_CHANNELS.length];
                  author = { name: channel.name, avatar: channel.icon, role: 'Haber Kanalı' };
                } else if (isCommentator) {
                  const commentator = COMMENTATORS[idx % COMMENTATORS.length];
                  author = commentator;
                }

                return (
                  <Card key={comment.id || idx} className="bg-slate-800/90 border border-white/10 p-4 hover:border-white/20 transition-all">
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
                    <p className="font-outfit text-slate-200 text-sm sm:text-base leading-relaxed">
                      {comment.yorum}
                    </p>
                    <div className="flex items-center gap-4 mt-3 text-xs font-outfit text-slate-500">
                      <span>{new Date(comment.created_at).toLocaleDateString('tr-TR')}</span>
                    </div>
                  </Card>
                );
              })}
            </>
          )}

          {activeTab === 'my-posts' && (
            userPosts.length > 0 ? userPosts.map((post) => (
              <Card key={post.id} className="bg-slate-800/90 border-2 border-slate-700 p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-anton text-white mb-2">Sen</h3>
                    <p className="text-base font-outfit text-slate-200 mb-3">{post.icerik}</p>
                    <div className="flex items-center gap-4 text-sm text-slate-400 font-outfit">
                      <span className="flex items-center gap-1">
                        <Heart className="w-4 h-4" />
                        {post.begeni.toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4" />
                        {post.yorum_sayisi}
                      </span>
                      <span className="ml-auto text-xs">
                        {new Date(post.created_at).toLocaleDateString('tr-TR')}</span>
                    </div>
                  </div>
                </div>
              </Card>
            )) : (
              <Card className="bg-slate-800/90 p-8 text-center">
                <p className="text-lg font-outfit text-slate-300">Henüz post yok. İlk postunu paylaş!</p>
              </Card>
            )
          )}

          {activeTab === 'news' && (
            aiComments.length > 0 ? aiComments.map((comment, idx) => {
              const colorIdx = idx % AVATAR_COLORS.length;
              const isNews = comment.tip === 'medya';
              const isCommentator = comment.tip === 'teknik_direktor';
              
              let author = { name: 'Taraftar', avatar: 'T', role: 'Taraftar' };
              
              if (isNews) {
                const channel = NEWS_CHANNELS[idx % NEWS_CHANNELS.length];
                author = { name: channel.name, avatar: channel.icon, role: 'Haber Kanalı' };
              } else if (isCommentator) {
                const commentator = COMMENTATORS[idx % COMMENTATORS.length];
                author = commentator;
              }

              return (
                <Card key={comment.id || idx} className="bg-slate-800/90 border border-white/10 p-4 hover:border-white/20 transition-all">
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
                  <p className="font-outfit text-slate-200 text-sm sm:text-base leading-relaxed">
                    {comment.yorum}
                  </p>
                  <div className="flex items-center gap-4 mt-3 text-xs font-outfit text-slate-500">
                    <span>{new Date(comment.created_at).toLocaleDateString('tr-TR')}</span>
                  </div>
                </Card>
              );
            }) : (
              <Card className="bg-slate-800/90 p-8 text-center">
                <p className="text-lg font-outfit text-slate-300">Henüz haber yok.</p>
              </Card>
            )
          )}
        </div>

        <Button onClick={() => navigate('/career-hub')} variant="ghost" className="w-full text-slate-400 hover:text-white">
          <ArrowLeft className="mr-2 w-4 h-4" />
          Geri Dön
        </Button>
      </div>
    </div>
  );
}
