require("dotenv").config();
const express = require("express");
const Console = require("./ConsoleUtils");
const CryptoUtils = require("./CryptoUtils");
const bodyParser = require('body-parser');
const AntiCheat = require('./AntiCheatUtils');
const { handlePartyUpdate } = require("./BeastRoomUtils");

const {
  BackendUtils,
  UserModel,
  UserController,
  RoundController,
  BattlePassController,
  EconomyController,
  AnalyticsController,
  FriendsController,
  NewsController,
  MissionsController,
  TournamentXController,
  MatchmakingController,
  TournamentController,
  SocialController,
  EventsController,
  CheatController,
  CreatorCodeController,
  authenticate,
  errorControll,
  sendShared,
  OnlineCheck,
  VerifyPhoton,
  getAppId,
  sendADM,
  SharedData,
  Database
} = require("./BackendUtils");

const app = express();
const Title = "Byte Backend";

// Log Brutal de qualquer requisição
app.use((req, res, next) => {
  const time = new Date().toLocaleTimeString();
  const logReq = `\x1b[47m\x1b[30m[ REQ ]\x1b[0m ${time} | ${req.method} ${req.path} | IP: ${req.ip}`;
  console.log(logReq);
  next();
});

const PORT = process.env.PORT || 8080;
const IsMaintenanceActive = false;
app.use(express.text({ type: "*/*" }));
app.use((req, res, next) => {
  if (req.body && typeof req.body === "string") {
    try {
      req.body = JSON.parse(req.body);
    } catch (e) {
      // Ignorar erro de parse
    }
  }
  next();
});
app.post("/party/update", handlePartyUpdate);
app.use(express.json());

// Log do Body (Seguro)
app.use((req, res, next) => {
  if (req.method === 'POST' && req.body) {
    try {
      const bodyStr = JSON.stringify(req.body);
      if (bodyStr && typeof bodyStr === 'string') {
        console.log(`\x1b[34m[ BODY ]\x1b[0m ${bodyStr.substring(0, 200)}`);
      }
    } catch (err) {
      // Ignorar erro de stringify
    }
  }
  next();
});
app.get('/user/tournaments', async (req, res) => {
    try {
        const userId = parseInt(req.query.userId);
        const deviceId = req.query.deviceId;
        if (!userId && !deviceId) return res.status(400).json({ error: 'userId or deviceId required' });
        const user = userId
            ? await UserModel.findById(userId)
            : await UserModel.findByDeviceId(deviceId);
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json({ tournamentsWon: user.tournamentsWon ?? 0 });
    } catch (err) {
        Console.error('Tournaments', 'Fetch error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get("/game-events/me", EventsController.getActive);
app.get("/game-events/list", EventsController.getActive);
app.get("/game-events/all", EventsController.getActive);
app.get("/game-events/v1/list", EventsController.getActive);
app.get("/game-events/v2/list", EventsController.getActive);
app.post("/game-events/join/", EventsController.join);


app.use((req, res, next) => {
 
  if (IsMaintenanceActive) {
    return res.status(503).json({
        status: "Maintenance",
        message: "servers OFF"
      });
  }

  
  next();
});
app.get('/version/get', (req, res) => {
  const version = '1.6.1';
  const encrypted = CryptoUtils.Encrypt(version);
  res.json(encrypted);
});
app.use(authenticate);


app.post("/photon/auth", VerifyPhoton);
app.get("/photon/get", getAppId);
app.get("/onlinecheck", OnlineCheck);
app.get("/matchmaking/filter", MatchmakingController.getMatchmakingFilter);
app.post('/user/login', UserController.login);
app.get('/user/config', sendShared);
app.get('/usersettings', UserController.getSettings);
app.post('/user/updateusername', UserController.updateUsername);
app.post('/user/update', UserController.updateUsername);
app.put('/user/v2/updateusername', UserController.updateUsername);
app.get('/user/deleteaccount', UserController.deleteAccount);
app.post('/user/linkplatform', UserController.linkPlatform);
app.post('/user/unlinkplatform', UserController.unlinkPlatform);
app.get("/shared/:version/:type", sendShared);
app.post('/user/profile', UserController.getProfile);
app.post('/user-equipped-cosmetics/update', UserController.updateCosmetics);
app.post('/user/cosmetics/addskin', UserController.addSkin);
app.post('/user/inventory/selection', UserController.setEquippedCosmetic);
app.get('/round/finish/:round', RoundController.finishRound);
app.get('/round/finishv2/:round', RoundController.finishRound);
app.post("/round/finish/v3/:region/:appid/:jwt", RoundController.finishRound)
app.post('/round/customroundfinish/:region/:appid/:naosei', RoundController.finishCustomRound);
app.post('/round/finish/v4/:round', RoundController.finishRoundV4);
app.post('/round/eventfinish/v4/:round', RoundController.finishRoundV4);
app.post('/round/eventfinish/v3/:region/:appid/:jwt/:eventId', RoundController.finishEventRoundV3);
app.get('/battlepass', BattlePassController.getBattlePass);
app.post('/battlepass/claimv3', BattlePassController.claimReward);
app.get('/battlepass/purchasev2', BattlePassController.purchaseBattlePass);
app.post('/battlepass/complete', BattlePassController.completeBattlePass);
app.get('/economy/purchase/:item', EconomyController.purchase); 
app.get('/economy/purchasegacha/:itemId/:count', EconomyController.purchaseGasha); 
app.get('/economy/purchaseluckyspin', EconomyController.purchaseLuckySpin); 
app.get('/economy/purchasedrop/:itemId/:count', EconomyController.purchaseDrop); 
app.post('/economy/purchaseluckyspinwheel', EconomyController.purchaseLuckySpinWheel);
app.post('/economy/:currencyType/give/:amount', EconomyController.giveCurrency); 
app.get('/missions', MissionsController.getMissions);
app.post('/missions/:missionId/rewards/claim/v2', MissionsController.claimMissionReward);
app.post('/missions/objective/:objectiveId/:milestoneId/rewards/claim/v2', MissionsController.claimMilestoneReward);
app.post('/friends/request/accept', FriendsController.add);
app.delete('/friends/:UserId', FriendsController.remove);
app.get('/friends', FriendsController.list);
app.post('/friends/search', FriendsController.search);
app.post('/friends/request', FriendsController.request);
app.post('/friends/accept', FriendsController.accept);
app.post('/friends/request/decline', FriendsController.reject);
app.post('/friends/cancel', FriendsController.cancel);
app.get('/friends/request', FriendsController.pending);
app.post("/game-events/join/", EventsController.join);
app.get("/user/news", NewsController.GetNews);
app.get("/news/get", NewsController.GetNews);
app.get("/news/list", NewsController.GetNews);
app.get("/news/all", NewsController.GetNews);
app.post("/news", NewsController.CreateNews);
app.post('/analytics', AnalyticsController.analytic);
app.get('/highscore/:type/list/', UserController.getHighscore);
app.get("/social/interactions", SocialController.getInteractions);
app.post("/user/cheat", CheatController.reportCheat);
app.post("/user/creator-codes", CreatorCodeController.support);
app.get("/user/creator-codes", CreatorCodeController.getCreator);

// Rotas extras para evitar 404 e erros no console do jogo
app.get("/collection-events/me", (req, res) => res.json({}));
app.get("/cosmetic-sources-config", (req, res) => res.json({}));
app.get("/economy/offers/purchasedV2", (req, res) => res.json([]));
app.get("/user/steampricesv2", (req, res) => res.json([]));
app.post("/pusher/authenticate", (req, res) => res.json({ auth: "ok" }));
app.post("/pusher/authorize", (req, res) => res.json({ auth: "ok" }));

app.get("/admin/autorizados", sendADM);
app.get("/tournamentx/active", TournamentXController.getActive);
app.get("/tournamentx/active/v2", TournamentXController.getActive);
app.get("/tournamentx/seasons", TournamentXController.getSeasons);
app.get("/tournamentx/season/:seasonId/progress", TournamentXController.getSeasonProgress);
app.post("/tournamentx/season/:seasonId/claim/:awardId", TournamentXController.claimSeasonReward);
app.post("/tournamentx/:tournamentId/join", TournamentXController.join);
app.post("/tournamentx/:tournamentId/join/v2", TournamentXController.join);
app.post("/tournamentx/:tournamentId/leave", TournamentXController.leave);
app.post("/tournamentx/:tournamentId/leave/v2", TournamentXController.leave);
app.post("/round/tournament/finish/v2", TournamentXController.finish); 

app.get("/api/v1/ping", async (req, res) => {
  res.status(200).send("OK");
});

// Rastreador Brutal de 404
app.use((req, res) => {
  console.log(`\x1b[41m\x1b[37m 404 ERROR \x1b[0m Rota não encontrada: ${req.method} ${req.path}`);
  res.status(404).json({ error: "Rota não encontrada no Byte Backend" });
});

app.listen(PORT, () => {
  const currentDate = new Date().toLocaleString().replace(",", " |");
  console.log(`\x1b[36m[ ${Title} ]\x1b[0m Versão: 0.56 | Port: ${PORT} | ${currentDate}`);
  
  console.log("");
  console.log("\x1b[42m\x1b[30m O que fazer: \x1b[0m");
  console.log("\x1b[31m- Workshop e UGC foram completamente removidos/desativados.\x1b[0m");
  console.log("\x1b[32m- Adicionada nova cor secreta: RAINBOW (Arco-íris).\x1b[0m");
  console.log("");
});
