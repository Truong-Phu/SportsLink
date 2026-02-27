using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
        //     migrationBuilder.CreateTable(
        //         name: "Sports",
        //         columns: table => new
        //         {
        //             SportId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             SportName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false)
        //         },
        //         constraints: table =>
        //         {
        //             table.PrimaryKey("PK_Sports", x => x.SportId);
        //         });

        //     migrationBuilder.CreateTable(
        //         name: "Users",
        //         columns: table => new
        //         {
        //             UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             UserName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
        //             Age = table.Column<int>(type: "int", nullable: false),
        //             Gender = table.Column<string>(type: "nvarchar(max)", nullable: false),
        //             Avatar = table.Column<string>(type: "nvarchar(max)", nullable: false),
        //             Location = table.Column<string>(type: "nvarchar(max)", nullable: false),
        //             Email = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
        //             PasswordHash = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
        //             CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
        //         },
        //         constraints: table =>
        //         {
        //             table.PrimaryKey("PK_Users", x => x.UserId);
        //         });

        //     migrationBuilder.CreateTable(
        //         name: "Events",
        //         columns: table => new
        //         {
        //             EventId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             EventName = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
        //             SportId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             OrganizerId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             EventDate = table.Column<DateTime>(type: "datetime2", nullable: false),
        //             Location = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
        //             MaxParticipants = table.Column<int>(type: "int", nullable: false),
        //             CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
        //         },
        //         constraints: table =>
        //         {
        //             table.PrimaryKey("PK_Events", x => x.EventId);
        //             table.ForeignKey(
        //                 name: "FK_Events_Sports_SportId",
        //                 column: x => x.SportId,
        //                 principalTable: "Sports",
        //                 principalColumn: "SportId",
        //                 onDelete: ReferentialAction.Cascade);
        //             table.ForeignKey(
        //                 name: "FK_Events_Users_OrganizerId",
        //                 column: x => x.OrganizerId,
        //                 principalTable: "Users",
        //                 principalColumn: "UserId",
        //                 onDelete: ReferentialAction.Cascade);
        //         });

        //     migrationBuilder.CreateTable(
        //         name: "Friends",
        //         columns: table => new
        //         {
        //             Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             User1Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             User2Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             Status = table.Column<string>(type: "nvarchar(max)", nullable: false),
        //             CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
        //         },
        //         constraints: table =>
        //         {
        //             table.PrimaryKey("PK_Friends", x => x.Id);
        //             table.ForeignKey(
        //                 name: "FK_Friends_Users_User1Id",
        //                 column: x => x.User1Id,
        //                 principalTable: "Users",
        //                 principalColumn: "UserId",
        //                 onDelete: ReferentialAction.Restrict);
        //             table.ForeignKey(
        //                 name: "FK_Friends_Users_User2Id",
        //                 column: x => x.User2Id,
        //                 principalTable: "Users",
        //                 principalColumn: "UserId",
        //                 onDelete: ReferentialAction.Restrict);
        //         });

        //     migrationBuilder.CreateTable(
        //         name: "Messages",
        //         columns: table => new
        //         {
        //             MessageId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             SenderId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             ReceiverId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             Content = table.Column<string>(type: "nvarchar(max)", nullable: false),
        //             SentAt = table.Column<DateTime>(type: "datetime2", nullable: false)
        //         },
        //         constraints: table =>
        //         {
        //             table.PrimaryKey("PK_Messages", x => x.MessageId);
        //             table.ForeignKey(
        //                 name: "FK_Messages_Users_ReceiverId",
        //                 column: x => x.ReceiverId,
        //                 principalTable: "Users",
        //                 principalColumn: "UserId",
        //                 onDelete: ReferentialAction.Restrict);
        //             table.ForeignKey(
        //                 name: "FK_Messages_Users_SenderId",
        //                 column: x => x.SenderId,
        //                 principalTable: "Users",
        //                 principalColumn: "UserId",
        //                 onDelete: ReferentialAction.Restrict);
        //         });

        //     migrationBuilder.CreateTable(
        //         name: "Notifications",
        //         columns: table => new
        //         {
        //             NotificationId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             Message = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
        //             IsRead = table.Column<bool>(type: "bit", nullable: false),
        //             CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
        //         },
        //         constraints: table =>
        //         {
        //             table.PrimaryKey("PK_Notifications", x => x.NotificationId);
        //             table.ForeignKey(
        //                 name: "FK_Notifications_Users_UserId",
        //                 column: x => x.UserId,
        //                 principalTable: "Users",
        //                 principalColumn: "UserId",
        //                 onDelete: ReferentialAction.Cascade);
        //         });

        //     migrationBuilder.CreateTable(
        //         name: "PlayerSports",
        //         columns: table => new
        //         {
        //             Id = table.Column<int>(type: "int", nullable: false)
        //                 .Annotation("SqlServer:Identity", "1, 1"),
        //             UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             Sport = table.Column<string>(type: "nvarchar(max)", nullable: false)
        //         },
        //         constraints: table =>
        //         {
        //             table.PrimaryKey("PK_PlayerSports", x => x.Id);
        //             table.ForeignKey(
        //                 name: "FK_PlayerSports_Users_UserId",
        //                 column: x => x.UserId,
        //                 principalTable: "Users",
        //                 principalColumn: "UserId",
        //                 onDelete: ReferentialAction.Cascade);
        //         });

        //     migrationBuilder.CreateTable(
        //         name: "UserLocations",
        //         columns: table => new
        //         {
        //             LocationId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             City = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
        //             District = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
        //             CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
        //         },
        //         constraints: table =>
        //         {
        //             table.PrimaryKey("PK_UserLocations", x => x.LocationId);
        //             table.ForeignKey(
        //                 name: "FK_UserLocations_Users_UserId",
        //                 column: x => x.UserId,
        //                 principalTable: "Users",
        //                 principalColumn: "UserId",
        //                 onDelete: ReferentialAction.Cascade);
        //         });

        //     migrationBuilder.CreateTable(
        //         name: "ActivityHistories",
        //         columns: table => new
        //         {
        //             ActivityId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             EventId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             ActivityType = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
        //             CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
        //         },
        //         constraints: table =>
        //         {
        //             table.PrimaryKey("PK_ActivityHistories", x => x.ActivityId);
        //             table.ForeignKey(
        //                 name: "FK_ActivityHistories_Events_EventId",
        //                 column: x => x.EventId,
        //                 principalTable: "Events",
        //                 principalColumn: "EventId",
        //                 onDelete: ReferentialAction.Cascade);
        //             table.ForeignKey(
        //                 name: "FK_ActivityHistories_Users_UserId",
        //                 column: x => x.UserId,
        //                 principalTable: "Users",
        //                 principalColumn: "UserId");
        //         });

        //     migrationBuilder.CreateTable(
        //         name: "EventParticipants",
        //         columns: table => new
        //         {
        //             EventId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             JoinedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
        //         },
        //         constraints: table =>
        //         {
        //             table.PrimaryKey("PK_EventParticipants", x => new { x.EventId, x.UserId });
        //             table.ForeignKey(
        //                 name: "FK_EventParticipants_Events_EventId",
        //                 column: x => x.EventId,
        //                 principalTable: "Events",
        //                 principalColumn: "EventId",
        //                 onDelete: ReferentialAction.Cascade);
        //             table.ForeignKey(
        //                 name: "FK_EventParticipants_Users_UserId",
        //                 column: x => x.UserId,
        //                 principalTable: "Users",
        //                 principalColumn: "UserId",
        //                 onDelete: ReferentialAction.Cascade);
        //         });

        //     migrationBuilder.CreateTable(
        //         name: "Ratings",
        //         columns: table => new
        //         {
        //             RatingId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             ReviewerId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             RatedUserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             EventId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
        //             RatingValue = table.Column<int>(type: "int", nullable: false),
        //             Comment = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
        //             CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
        //         },
        //         constraints: table =>
        //         {
        //             table.PrimaryKey("PK_Ratings", x => x.RatingId);
        //             table.ForeignKey(
        //                 name: "FK_Ratings_Events_EventId",
        //                 column: x => x.EventId,
        //                 principalTable: "Events",
        //                 principalColumn: "EventId",
        //                 onDelete: ReferentialAction.Cascade);
        //             table.ForeignKey(
        //                 name: "FK_Ratings_Users_RatedUserId",
        //                 column: x => x.RatedUserId,
        //                 principalTable: "Users",
        //                 principalColumn: "UserId",
        //                 onDelete: ReferentialAction.Cascade);
        //             table.ForeignKey(
        //                 name: "FK_Ratings_Users_ReviewerId",
        //                 column: x => x.ReviewerId,
        //                 principalTable: "Users",
        //                 principalColumn: "UserId",
        //                 onDelete: ReferentialAction.Cascade);
        //         });

        //     migrationBuilder.CreateIndex(
        //         name: "IX_ActivityHistories_EventId",
        //         table: "ActivityHistories",
        //         column: "EventId");

        //     migrationBuilder.CreateIndex(
        //         name: "IX_ActivityHistories_UserId",
        //         table: "ActivityHistories",
        //         column: "UserId");

        //     migrationBuilder.CreateIndex(
        //         name: "IX_EventParticipants_UserId",
        //         table: "EventParticipants",
        //         column: "UserId");

        //     migrationBuilder.CreateIndex(
        //         name: "IX_Events_OrganizerId",
        //         table: "Events",
        //         column: "OrganizerId");

        //     migrationBuilder.CreateIndex(
        //         name: "IX_Events_SportId",
        //         table: "Events",
        //         column: "SportId");

        //     migrationBuilder.CreateIndex(
        //         name: "IX_Friends_User1Id",
        //         table: "Friends",
        //         column: "User1Id");

        //     migrationBuilder.CreateIndex(
        //         name: "IX_Friends_User2Id",
        //         table: "Friends",
        //         column: "User2Id");

        //     migrationBuilder.CreateIndex(
        //         name: "IX_Messages_ReceiverId",
        //         table: "Messages",
        //         column: "ReceiverId");

        //     migrationBuilder.CreateIndex(
        //         name: "IX_Messages_SenderId",
        //         table: "Messages",
        //         column: "SenderId");

        //     migrationBuilder.CreateIndex(
        //         name: "IX_Notifications_UserId",
        //         table: "Notifications",
        //         column: "UserId");

        //     migrationBuilder.CreateIndex(
        //         name: "IX_PlayerSports_UserId",
        //         table: "PlayerSports",
        //         column: "UserId");

        //     migrationBuilder.CreateIndex(
        //         name: "IX_Ratings_EventId",
        //         table: "Ratings",
        //         column: "EventId");

        //     migrationBuilder.CreateIndex(
        //         name: "IX_Ratings_RatedUserId",
        //         table: "Ratings",
        //         column: "RatedUserId");

        //     migrationBuilder.CreateIndex(
        //         name: "IX_Ratings_ReviewerId",
        //         table: "Ratings",
        //         column: "ReviewerId");

        //     migrationBuilder.CreateIndex(
        //         name: "IX_UserLocations_UserId",
        //         table: "UserLocations",
        //         column: "UserId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // migrationBuilder.DropTable(
            //     name: "ActivityHistories");

            // migrationBuilder.DropTable(
            //     name: "EventParticipants");

            // migrationBuilder.DropTable(
            //     name: "Friends");

            // migrationBuilder.DropTable(
            //     name: "Messages");

            // migrationBuilder.DropTable(
            //     name: "Notifications");

            // migrationBuilder.DropTable(
            //     name: "PlayerSports");

            // migrationBuilder.DropTable(
            //     name: "Ratings");

            // migrationBuilder.DropTable(
            //     name: "UserLocations");

            // migrationBuilder.DropTable(
            //     name: "Events");

            // migrationBuilder.DropTable(
            //     name: "Sports");

            // migrationBuilder.DropTable(
            //     name: "Users");
        }
    }
}
