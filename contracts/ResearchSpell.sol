// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ResearchSpell {
    struct Research {
        uint256 id;
        address author;
        string content;
        string title;
        string aiModel;
        uint256 timestamp;
        uint256 likes;
        uint256 commentCount;
        bool exists;
    }

    struct Comment {
        uint256 id;
        uint256 researchId;
        address author;
        string content;
        uint256 timestamp;
    }

    struct User {
        address wallet;
        string username;
        uint256 researchCount;
        uint256 totalLikes;
        bool exists;
    }

    // State variables
    uint256 public researchCounter;
    uint256 public commentCounter;
    address public owner;
    address public usdcReceiver;

    mapping(uint256 => Research) public researches;
    mapping(address => User) public users;
    mapping(uint256 => mapping(address => bool)) public hasLiked;
    mapping(uint256 => Comment[]) public researchComments;
    mapping(address => uint256[]) public userResearches;

    // Events
    event ResearchPosted(uint256 indexed id, address indexed author, string title, uint256 timestamp);
    event ResearchLiked(uint256 indexed id, address indexed liker, uint256 totalLikes);
    event ResearchUnliked(uint256 indexed id, address indexed unliker, uint256 totalLikes);
    event CommentAdded(uint256 indexed researchId, uint256 indexed commentId, address indexed author);
    event UserRegistered(address indexed wallet, string username);
    event TipReceived(address indexed from, uint256 amount, uint256 timestamp);

    constructor(address _usdcReceiver) {
        owner = msg.sender;
        usdcReceiver = _usdcReceiver;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    // Register user
    function registerUser(string memory _username) public {
        require(!users[msg.sender].exists, "User already registered");
        require(bytes(_username).length > 0, "Username cannot be empty");
        require(bytes(_username).length <= 32, "Username too long");

        users[msg.sender] = User({
            wallet: msg.sender,
            username: _username,
            researchCount: 0,
            totalLikes: 0,
            exists: true
        });

        emit UserRegistered(msg.sender, _username);
    }

    // Post research
    function postResearch(
        string memory _title,
        string memory _content,
        string memory _aiModel
    ) public returns (uint256) {
        require(users[msg.sender].exists, "User must be registered");
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(bytes(_content).length > 0, "Content cannot be empty");

        researchCounter++;

        researches[researchCounter] = Research({
            id: researchCounter,
            author: msg.sender,
            content: _content,
            title: _title,
            aiModel: _aiModel,
            timestamp: block.timestamp,
            likes: 0,
            commentCount: 0,
            exists: true
        });

        userResearches[msg.sender].push(researchCounter);
        users[msg.sender].researchCount++;

        emit ResearchPosted(researchCounter, msg.sender, _title, block.timestamp);

        return researchCounter;
    }

    // Like research
    function likeResearch(uint256 _researchId) public {
        require(researches[_researchId].exists, "Research does not exist");
        require(!hasLiked[_researchId][msg.sender], "Already liked");

        researches[_researchId].likes++;
        hasLiked[_researchId][msg.sender] = true;
        users[researches[_researchId].author].totalLikes++;

        emit ResearchLiked(_researchId, msg.sender, researches[_researchId].likes);
    }

    // Unlike research
    function unlikeResearch(uint256 _researchId) public {
        require(researches[_researchId].exists, "Research does not exist");
        require(hasLiked[_researchId][msg.sender], "Not liked yet");

        researches[_researchId].likes--;
        hasLiked[_researchId][msg.sender] = false;
        users[researches[_researchId].author].totalLikes--;

        emit ResearchUnliked(_researchId, msg.sender, researches[_researchId].likes);
    }

    // Add comment
    function addComment(uint256 _researchId, string memory _content) public {
        require(researches[_researchId].exists, "Research does not exist");
        require(users[msg.sender].exists, "User must be registered");
        require(bytes(_content).length > 0, "Comment cannot be empty");

        commentCounter++;

        Comment memory newComment = Comment({
            id: commentCounter,
            researchId: _researchId,
            author: msg.sender,
            content: _content,
            timestamp: block.timestamp
        });

        researchComments[_researchId].push(newComment);
        researches[_researchId].commentCount++;

        emit CommentAdded(_researchId, commentCounter, msg.sender);
    }

    // Get all researches
    function getAllResearches() public view returns (Research[] memory) {
        Research[] memory allResearches = new Research[](researchCounter);
        
        for (uint256 i = 1; i <= researchCounter; i++) {
            allResearches[i - 1] = researches[i];
        }
        
        return allResearches;
    }

    // Get user's researches
    function getUserResearches(address _user) public view returns (uint256[] memory) {
        return userResearches[_user];
    }

    // Get research comments
    function getResearchComments(uint256 _researchId) public view returns (Comment[] memory) {
        return researchComments[_researchId];
    }

    // Check if user liked research
    function hasUserLiked(uint256 _researchId, address _user) public view returns (bool) {
        return hasLiked[_researchId][_user];
    }

    // Get user info
    function getUser(address _wallet) public view returns (User memory) {
        return users[_wallet];
    }

    // Log tip received (called by frontend after USDC transfer)
    function logTip(address _from, uint256 _amount) public {
        emit TipReceived(_from, _amount, block.timestamp);
    }

    // Update USDC receiver address
    function updateUsdcReceiver(address _newReceiver) public onlyOwner {
        require(_newReceiver != address(0), "Invalid address");
        usdcReceiver = _newReceiver;
    }
}
