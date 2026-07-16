using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace KresOdemeSistemi.API.Migrations
{
    /// <inheritdoc />
    public partial class PersonelTcEklendi : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "TcNo",
                table: "Kullanicilar",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "TcNo",
                table: "Kullanicilar");
        }
    }
}
